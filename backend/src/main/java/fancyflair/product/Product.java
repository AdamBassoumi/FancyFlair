package fancyflair.product;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import fancyflair.shop.Shop;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal price;

    /** Address of the picture, which is also the file people download. */
    @Column(nullable = false)
    private String image;

    @Column(nullable = false)
    private LocalDate addedOn;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Shop shop;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id desc")
    private List<Review> reviews = new ArrayList<>();

    public Product(Shop shop, LocalDate addedOn) {
        this.shop = shop;
        this.addedOn = addedOn;
    }

    public void describe(String name, String description, BigDecimal price, Category category) {
        this.name = name.trim();
        this.description = description.trim();
        this.price = price;
        this.category = category;
    }

    public void showImage(String image) {
        this.image = image;
    }
}
