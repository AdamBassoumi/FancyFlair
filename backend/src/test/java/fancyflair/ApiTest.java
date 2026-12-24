package fancyflair;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import javax.imageio.ImageIO;

import com.jayway.jsonpath.JsonPath;
import fancyflair.account.AccountService;
import fancyflair.account.LoggedInUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:test",
        "spring.datasource.username=sa",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
@Transactional
class ApiTest {

    @TempDir
    static Path uploads;

    @Autowired MockMvc mvc;
    @Autowired AccountService accounts;

    private LoggedInUser seller;
    private LoggedInUser buyer;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("fancyflair.uploads", uploads::toString);
    }

    @BeforeEach
    void createPeople() throws Exception {
        accounts.register("Sam", "sam@example.com", "password-s");
        accounts.register("Bea", "bea@example.com", "password-b");
        seller = accounts.loadUserByUsername("sam@example.com");
        buyer = accounts.loadUserByUsername("bea@example.com");
        openShop(seller).andExpect(status().isCreated());
    }

    @Test
    void visitorsCanLookButNotChangeAnything() throws Exception {
        int id = addProduct();
        mvc.perform(get("/api/products")).andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(get("/api/products/" + id)).andExpect(jsonPath("$.name").value("Card"));
        mvc.perform(get("/api/me")).andExpect(status().isNoContent());

        mvc.perform(delete("/api/products/" + id).with(csrf())).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/me/wishlist/" + id).with(csrf())).andExpect(status().isUnauthorized());
    }

    @Test
    void registersThenLogsIn() throws Exception {
        String form = """
                {"name": "Zoe", "email": "Zoe@Example.com", "password": "long-enough"}""";
        mvc.perform(json(post("/api/register"), form)).andExpect(status().isCreated());
        mvc.perform(json(post("/api/register"), form)).andExpect(status().isConflict());

        mvc.perform(post("/api/login").with(csrf()).param("email", "zoe@example.com").param("password", "long-enough"))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/login").with(csrf()).param("email", "zoe@example.com").param("password", "wrong"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refusesAShortPasswordAndSaysWhy() throws Exception {
        mvc.perform(json(post("/api/register"), """
                        {"name": "Al", "email": "al@example.com", "password": "short"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("8 to 72")));
    }

    @Test
    void answersNeverContainAPasswordOrEmail() throws Exception {
        int id = addProduct();
        review(buyer, id).andExpect(status().isCreated());
        for (String page : new String[] {"/api/me", "/api/products", "/api/products/" + id, "/api/shops/" + shopId()}) {
            String body = mvc.perform(get(page).with(user(seller))).andReturn().getResponse().getContentAsString();
            assertEquals(-1, body.indexOf("assword"), page);
            assertEquals(-1, body.indexOf("@example.com"), page);
        }
    }

    @Test
    void onlyTheOwnerChangesAProduct() throws Exception {
        int id = addProduct();
        mvc.perform(delete("/api/products/" + id).with(user(buyer)).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(update(id).with(user(buyer))).andExpect(status().isForbidden());

        mvc.perform(update(id).with(user(seller))).andExpect(status().isOk());
        mvc.perform(get("/api/products/" + id))
                .andExpect(jsonPath("$.name").value("New name"))
                .andExpect(jsonPath("$.image", containsString("/api/images/")));
    }

    @Test
    void aDeletedProductLeavesWishlistsAndTheDisk() throws Exception {
        int id = addProduct();
        mvc.perform(put("/api/me/wishlist/" + id).with(user(buyer)).with(csrf())).andExpect(status().isOk());
        mvc.perform(get("/api/me").with(user(buyer))).andExpect(jsonPath("$.wishlist[0]").value(id));
        String image = JsonPath.read(
                mvc.perform(get("/api/products/" + id)).andReturn().getResponse().getContentAsString(), "$.image");
        mvc.perform(get(image)).andExpect(status().isOk()).andExpect(content().contentType(MediaType.IMAGE_PNG));

        mvc.perform(delete("/api/products/" + id).with(user(seller)).with(csrf())).andExpect(status().isOk());

        mvc.perform(get("/api/products")).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(get(image)).andExpect(status().isNotFound());
        assertEquals(false, Files.exists(uploads.resolve(image.substring(image.lastIndexOf('/') + 1))));
    }

    @Test
    void refusesAFileThatOnlyPretendsToBeAPicture() throws Exception {
        mvc.perform(form(new MockMultipartFile("image", "card.png", "image/png", "<script>".getBytes()))
                        .with(user(seller)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("PNG or JPEG")));
    }

    @Test
    void onePersonWritesOneReviewAndNeverOnTheirOwnProduct() throws Exception {
        int id = addProduct();
        review(seller, id).andExpect(status().isBadRequest());
        review(buyer, id).andExpect(status().isCreated());
        review(buyer, id).andExpect(status().isConflict());

        mvc.perform(get("/api/products"))
                .andExpect(jsonPath("$[0].rating").value(4.0))
                .andExpect(jsonPath("$[0].reviewCount").value(1));
    }

    @Test
    void oneShopPerPersonAndNoProductWithoutAShop() throws Exception {
        openShop(seller).andExpect(status().isConflict());
        mvc.perform(form(picture()).with(user(buyer))).andExpect(status().isBadRequest());
    }

    @Test
    void followsAndUnfollowsAShop() throws Exception {
        String url = "/api/me/shops/" + shopId();
        mvc.perform(put(url).with(user(buyer)).with(csrf())).andExpect(status().isOk());
        mvc.perform(put(url).with(user(buyer)).with(csrf())).andExpect(status().isOk());
        mvc.perform(get("/api/me").with(user(buyer))).andExpect(jsonPath("$.followedShops", hasSize(1)));
        mvc.perform(delete(url).with(user(buyer)).with(csrf())).andExpect(status().isOk());
        mvc.perform(get("/api/me").with(user(buyer))).andExpect(jsonPath("$.followedShops", hasSize(0)));
    }

    private ResultActions openShop(LoggedInUser owner) throws Exception {
        return mvc.perform(json(post("/api/shops"), """
                {"name": "Shop", "description": "Cards"}""").with(user(owner)));
    }

    private Integer shopId() throws Exception {
        return JsonPath.read(
                mvc.perform(get("/api/me").with(user(seller))).andReturn().getResponse().getContentAsString(),
                "$.shopId");
    }

    private int addProduct() throws Exception {
        String body = mvc.perform(form(picture()).with(user(seller)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.id");
    }

    private ResultActions review(LoggedInUser author, int productId) throws Exception {
        return mvc.perform(json(post("/api/products/" + productId + "/reviews"), """
                {"text": "Nice", "rating": 4}""").with(user(author)));
    }

    private MockHttpServletRequestBuilder form(MockMultipartFile image) throws Exception {
        return multipart("/api/products").file(image)
                .param("name", "Card").param("description", "A card").param("price", "4.50")
                .param("categoryId", categoryId()).with(csrf());
    }

    private MockHttpServletRequestBuilder update(int id) throws Exception {
        return put("/api/products/" + id)
                .param("name", "New name").param("description", "A card").param("price", "5")
                .param("categoryId", categoryId()).with(csrf());
    }

    private String categoryId() throws Exception {
        String body = mvc.perform(get("/api/categories")).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$[0].id").toString();
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body).with(csrf());
    }

    private static MockMultipartFile picture() throws Exception {
        ByteArrayOutputStream content = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB), "png", content);
        return new MockMultipartFile("image", "card.png", "image/png", content.toByteArray());
    }
}
