package fancyflair.product;

import java.time.LocalDate;

import fancyflair.account.Account;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "author_id"}))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Account author;

    @Column(nullable = false, length = 1000)
    private String text;

    private int rating;

    @Column(nullable = false)
    private LocalDate writtenOn;

    public Review(Product product, Account author, String text, int rating) {
        this.product = product;
        this.author = author;
        this.text = text;
        this.rating = rating;
        this.writtenOn = LocalDate.now();
    }
}
