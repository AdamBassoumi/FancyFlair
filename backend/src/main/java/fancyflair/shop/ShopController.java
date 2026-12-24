package fancyflair.shop;

import java.time.LocalDate;
import java.util.List;

import fancyflair.account.AccountRepository;
import fancyflair.account.LoggedInUser;
import fancyflair.common.ApiError;
import fancyflair.product.ProductRepository;
import fancyflair.product.ProductSummary;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shops")
@RequiredArgsConstructor
class ShopController {

    record ShopPage(Long id, String name, String description, LocalDate openedOn, List<ProductSummary> products) {
    }

    record NewShop(
            @NotBlank(message = "Give your shop a name.")
            @Size(max = 60, message = "The name is too long.") String name,
            @NotBlank(message = "Describe what you sell.")
            @Size(max = 1000, message = "The description is too long.") String description) {
    }

    private final ShopRepository shops;
    private final ProductRepository products;
    private final AccountRepository accounts;

    @GetMapping("/{id}")
    ShopPage show(@PathVariable Long id) {
        Shop shop = shops.findById(id).orElseThrow(() -> ApiError.notFound("shop"));
        return new ShopPage(
                shop.getId(), shop.getName(), shop.getDescription(), shop.getOpenedOn(), products.summaries(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    void open(@AuthenticationPrincipal LoggedInUser user, @Valid @RequestBody NewShop form) {
        if (shops.findByOwnerId(user.getId()).isPresent()) {
            throw ApiError.conflict("You already have a shop.");
        }
        shops.save(new Shop(
                form.name().trim(), form.description().trim(), accounts.getReferenceById(user.getId())));
    }
}
