package fancyflair.account;

import java.util.List;
import java.util.Optional;

import fancyflair.product.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AccountRepository extends JpaRepository<Account, Long> {

    boolean existsByEmail(String email);

    Optional<Account> findByEmail(String email);

    @Query("select a from Account a where :product member of a.wishlist")
    List<Account> findByWishedProduct(Product product);
}
