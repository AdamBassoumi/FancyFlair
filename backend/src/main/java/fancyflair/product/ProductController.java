package fancyflair.product;

import java.util.List;
import java.util.Map;

import fancyflair.account.LoggedInUser;
import fancyflair.product.ProductService.ProductPage;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
class ProductController {

    record NewReview(
            @NotBlank(message = "Write a few words.")
            @Size(max = 1000, message = "The review is too long.") String text,
            @Min(value = 1, message = "Choose 1 to 5 stars.")
            @Max(value = 5, message = "Choose 1 to 5 stars.") int rating) {
    }

    private final ProductService service;
    private final ProductRepository products;
    private final CategoryRepository categories;
    private final ImageStore images;

    @GetMapping("/categories")
    List<Category> categories() {
        return categories.findAll(Sort.by("name"));
    }

    @GetMapping("/products")
    List<ProductSummary> list() {
        return products.summaries(null);
    }

    @GetMapping("/products/{id}")
    ProductPage show(@PathVariable Long id) {
        return service.page(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Long> add(
            @AuthenticationPrincipal LoggedInUser user, @Valid ProductForm form,
            @RequestParam(required = false) MultipartFile image) {
        return Map.of("id", service.add(user.getId(), form, image));
    }

    @PutMapping("/products/{id}")
    void update(
            @AuthenticationPrincipal LoggedInUser user, @PathVariable Long id, @Valid ProductForm form,
            @RequestParam(required = false) MultipartFile image) {
        service.update(user.getId(), id, form, image);
    }

    @DeleteMapping("/products/{id}")
    void delete(@AuthenticationPrincipal LoggedInUser user, @PathVariable Long id) {
        service.delete(user.getId(), id);
    }

    @PostMapping("/products/{id}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    void review(
            @AuthenticationPrincipal LoggedInUser user, @PathVariable Long id, @Valid @RequestBody NewReview form) {
        service.review(user.getId(), id, form.text(), form.rating());
    }

    @GetMapping("/images/{name}")
    ResponseEntity<Resource> image(@PathVariable String name) {
        Resource image = images.open(name);
        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(image).orElseThrow())
                .body(image);
    }
}
