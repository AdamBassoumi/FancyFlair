package fancyflair.product;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /** Newest first, with ratings, in a single query. A null shop means every shop. */
    @Query("""
            select new fancyflair.product.ProductSummary(
                p.id, p.name, p.price, p.image, p.addedOn, p.category.id, s.id, s.name, avg(r.rating), count(r))
            from Product p join p.shop s left join p.reviews r
            where :shopId is null or s.id = :shopId
            group by p.id, p.name, p.price, p.image, p.addedOn, p.category.id, s.id, s.name
            order by p.addedOn desc, p.id desc
            """)
    List<ProductSummary> summaries(Long shopId);
}
