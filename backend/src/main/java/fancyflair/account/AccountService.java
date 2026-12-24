package fancyflair.account;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import fancyflair.common.ApiError;
import fancyflair.product.Product;
import fancyflair.product.ProductRepository;
import fancyflair.shop.Shop;
import fancyflair.shop.ShopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService implements UserDetailsService {

    /** What the site shows about the person who is logged in. Never the password. */
    public record Profile(
            Long id, String name, Long shopId, List<Long> wishlist, List<FollowedShop> followedShops) {
    }

    public record FollowedShop(Long id, String name) {
    }

    private final AccountRepository accounts;
    private final ProductRepository products;
    private final ShopRepository shops;
    private final PasswordEncoder passwordEncoder;

    public Account register(String name, String email, String password) {
        String normalizedEmail = normalize(email);
        if (accounts.existsByEmail(normalizedEmail)) {
            throw ApiError.conflict("This e-mail already has an account. Log in instead.");
        }
        return accounts.save(new Account(name.trim(), normalizedEmail, passwordEncoder.encode(password)));
    }

    @Override
    public LoggedInUser loadUserByUsername(String email) {
        return accounts.findByEmail(normalize(email))
                .map(LoggedInUser::new)
                .orElseThrow(() -> new UsernameNotFoundException("Unknown e-mail"));
    }

    @Transactional(readOnly = true)
    public Profile profile(Long accountId) {
        Account account = accounts.findById(accountId).orElseThrow();
        return new Profile(
                account.getId(),
                account.getName(),
                shops.findByOwnerId(accountId).map(Shop::getId).orElse(null),
                account.getWishlist().stream().map(Product::getId).toList(),
                account.getFollowedShops().stream()
                        .map(shop -> new FollowedShop(shop.getId(), shop.getName()))
                        .sorted(Comparator.comparing(FollowedShop::name))
                        .toList());
    }

    @Transactional
    public void setWished(Long accountId, Long productId, boolean wished) {
        Product product = products.findById(productId).orElseThrow(() -> ApiError.notFound("product"));
        Account account = accounts.findById(accountId).orElseThrow();
        if (wished) {
            account.getWishlist().add(product);
        } else {
            account.getWishlist().remove(product);
        }
    }

    @Transactional
    public void setFollowed(Long accountId, Long shopId, boolean followed) {
        Shop shop = shops.findById(shopId).orElseThrow(() -> ApiError.notFound("shop"));
        Account account = accounts.findById(accountId).orElseThrow();
        if (followed) {
            account.getFollowedShops().add(shop);
        } else {
            account.getFollowedShops().remove(shop);
        }
    }

    private String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
