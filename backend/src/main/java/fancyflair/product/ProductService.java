package fancyflair.product;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import fancyflair.account.AccountRepository;
import fancyflair.common.ApiError;
import fancyflair.shop.Shop;
import fancyflair.shop.ShopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
class ProductService {

    record ProductPage(
            Long id, String name, String description, BigDecimal price, String image, LocalDate addedOn,
            Long categoryId, String categoryName, Long shopId, String shopName, List<ReviewLine> reviews) {
    }

    record ReviewLine(Long id, Long authorId, String author, String text, int rating, LocalDate writtenOn) {
    }

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final ShopRepository shops;
    private final AccountRepository accounts;
    private final ImageStore images;

    @Transactional(readOnly = true)
    public ProductPage page(Long id) {
        Product product = find(id);
        return new ProductPage(
                product.getId(), product.getName(), product.getDescription(), product.getPrice(),
                product.getImage(), product.getAddedOn(),
                product.getCategory().getId(), product.getCategory().getName(),
                product.getShop().getId(), product.getShop().getName(),
                product.getReviews().stream()
                        .map(review -> new ReviewLine(
                                review.getId(), review.getAuthor().getId(), review.getAuthor().getName(),
                                review.getText(), review.getRating(), review.getWrittenOn()))
                        .toList());
    }

    @Transactional
    public Long add(Long accountId, ProductForm form, MultipartFile image) {
        Shop shop = shops.findByOwnerId(accountId)
                .orElseThrow(() -> ApiError.invalid("Open a shop before adding products."));
        if (isMissing(image)) {
            throw ApiError.invalid("Choose a picture.");
        }
        Product product = new Product(shop, LocalDate.now());
        describe(product, form);
        product.showImage(images.save(image));
        return products.save(product).getId();
    }

    /** Without a new picture, the product keeps the one it has. */
    @Transactional
    public void update(Long accountId, Long id, ProductForm form, MultipartFile image) {
        Product product = findOwned(accountId, id);
        describe(product, form);
        if (!isMissing(image)) {
            String previous = product.getImage();
            product.showImage(images.save(image));
            images.delete(previous);
        }
    }

    @Transactional
    public void delete(Long accountId, Long id) {
        Product product = findOwned(accountId, id);
        accounts.findByWishedProduct(product).forEach(account -> account.getWishlist().remove(product));
        products.delete(product);
        images.delete(product.getImage());
    }

    @Transactional
    public void review(Long accountId, Long id, String text, int rating) {
        Product product = find(id);
        if (product.getShop().getOwner().getId().equals(accountId)) {
            throw ApiError.invalid("You cannot review your own product.");
        }
        if (product.getReviews().stream().anyMatch(review -> review.getAuthor().getId().equals(accountId))) {
            throw ApiError.conflict("You have already reviewed this product.");
        }
        product.getReviews().add(new Review(product, accounts.getReferenceById(accountId), text.trim(), rating));
    }

    private void describe(Product product, ProductForm form) {
        Category category = categories.findById(form.categoryId()).orElseThrow(() -> ApiError.notFound("category"));
        product.describe(form.name(), form.description(), form.price(), category);
    }

    private Product find(Long id) {
        return products.findById(id).orElseThrow(() -> ApiError.notFound("product"));
    }

    private Product findOwned(Long accountId, Long id) {
        Product product = find(id);
        if (!product.getShop().getOwner().getId().equals(accountId)) {
            throw new ApiError(HttpStatus.FORBIDDEN, "This product belongs to another shop.");
        }
        return product;
    }

    private static boolean isMissing(MultipartFile image) {
        return image == null || image.isEmpty();
    }
}
