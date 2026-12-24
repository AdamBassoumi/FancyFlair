package fancyflair.account;

import java.util.LinkedHashSet;
import java.util.Set;

import fancyflair.product.Product;
import fancyflair.shop.Shop;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, length = 60)
    private String passwordHash;

    @ManyToMany
    @JoinTable(name = "wishlist")
    private Set<Product> wishlist = new LinkedHashSet<>();

    @ManyToMany
    @JoinTable(name = "followed_shop")
    private Set<Shop> followedShops = new LinkedHashSet<>();

    public Account(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
    }
}
