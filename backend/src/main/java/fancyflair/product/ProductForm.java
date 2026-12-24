package fancyflair.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

record ProductForm(
        @NotBlank(message = "Give the product a name.")
        @Size(max = 80, message = "The name is too long.") String name,
        @NotBlank(message = "Describe the product.")
        @Size(max = 2000, message = "The description is too long.") String description,
        @NotNull(message = "Enter a price.")
        @DecimalMin(value = "0.01", message = "The price must be more than zero.")
        @DecimalMax(value = "10000", message = "The price is too high.")
        @Digits(integer = 5, fraction = 2, message = "The price has too many decimals.") BigDecimal price,
        @NotNull(message = "Choose a category.") Long categoryId) {
}
