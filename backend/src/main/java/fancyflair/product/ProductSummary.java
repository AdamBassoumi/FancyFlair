package fancyflair.product;

import java.math.BigDecimal;
import java.time.LocalDate;

/** What a product card shows. The rating is null until somebody writes a review. */
public record ProductSummary(
        Long id,
        String name,
        BigDecimal price,
        String image,
        LocalDate addedOn,
        Long categoryId,
        Long shopId,
        String shopName,
        Double rating,
        Long reviewCount) {
}
