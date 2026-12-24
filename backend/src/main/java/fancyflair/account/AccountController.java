package fancyflair.account;

import fancyflair.account.AccountService.Profile;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
class AccountController {

    record Registration(
            @NotBlank(message = "Enter your name.")
            @Size(max = 60, message = "The name is too long.") String name,
            @NotBlank(message = "Enter your e-mail.")
            @Email(message = "This e-mail is not valid.") String email,
            @NotBlank(message = "Choose a password.")
            @Size(min = 8, max = 72, message = "The password needs 8 to 72 characters.") String password) {
    }

    private final AccountService accounts;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody Registration form) {
        accounts.register(form.name(), form.email(), form.password());
    }

    /** Empty when nobody is logged in: visitors are welcome too. */
    @GetMapping("/me")
    ResponseEntity<Profile> me(@AuthenticationPrincipal LoggedInUser user) {
        return user == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(accounts.profile(user.getId()));
    }

    @PutMapping("/me/wishlist/{productId}")
    void addWish(@AuthenticationPrincipal LoggedInUser user, @PathVariable Long productId) {
        accounts.setWished(user.getId(), productId, true);
    }

    @DeleteMapping("/me/wishlist/{productId}")
    void removeWish(@AuthenticationPrincipal LoggedInUser user, @PathVariable Long productId) {
        accounts.setWished(user.getId(), productId, false);
    }

    @PutMapping("/me/shops/{shopId}")
    void follow(@AuthenticationPrincipal LoggedInUser user, @PathVariable Long shopId) {
        accounts.setFollowed(user.getId(), shopId, true);
    }

    @DeleteMapping("/me/shops/{shopId}")
    void unfollow(@AuthenticationPrincipal LoggedInUser user, @PathVariable Long shopId) {
        accounts.setFollowed(user.getId(), shopId, false);
    }
}
