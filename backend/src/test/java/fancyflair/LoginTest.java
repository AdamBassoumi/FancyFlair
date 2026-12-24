package fancyflair;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.util.List;

import fancyflair.account.AccountService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

/** Logs in over real HTTP, with cookies, as the browser does. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:login",
        "spring.datasource.username=sa",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class LoginTest {

    @TempDir
    static Path uploads;

    @Autowired TestRestTemplate http;
    @Autowired AccountService accounts;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("fancyflair.uploads", uploads::toString);
    }

    @Test
    void needsTheCsrfTokenAndHidesTheSessionFromScripts() {
        accounts.register("Lina", "lina@example.com", "long-enough");

        String csrfCookie = cookie(http.getForEntity("/api/me", String.class), "XSRF-TOKEN");
        String token = csrfCookie.split("[=;]")[1];

        assertEquals(403, login(new HttpHeaders()).getStatusCode().value());

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.COOKIE, "XSRF-TOKEN=" + token);
        headers.add("X-XSRF-TOKEN", token);
        ResponseEntity<String> answer = login(headers);
        assertEquals(204, answer.getStatusCode().value());

        String session = cookie(answer, "JSESSIONID");
        assertTrue(session.contains("HttpOnly"));
        HttpHeaders loggedIn = new HttpHeaders();
        loggedIn.add(HttpHeaders.COOKIE, session.split(";")[0]);
        String me = http.exchange("/api/me", HttpMethod.GET, new HttpEntity<>(loggedIn), String.class).getBody();
        assertTrue(me.contains("Lina"));
        assertFalse(me.contains("lina@example.com"));
    }

    private ResponseEntity<String> login(HttpHeaders headers) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("email", "lina@example.com");
        form.add("password", "long-enough");
        return http.postForEntity("/api/login", new HttpEntity<>(form, headers), String.class);
    }

    private static String cookie(ResponseEntity<?> answer, String name) {
        List<String> cookies = answer.getHeaders().getOrDefault(HttpHeaders.SET_COOKIE, List.of());
        return cookies.stream().filter(cookie -> cookie.startsWith(name + "=") && !cookie.contains("Max-Age=0"))
                .findFirst().orElseThrow();
    }
}
