package fancyflair.product;

import java.util.List;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/** A new database starts with these, because there is no page to create categories. */
@Component
@Order(0)
@RequiredArgsConstructor
class DefaultCategories implements CommandLineRunner {

    private final CategoryRepository categories;

    @Override
    public void run(String... args) {
        if (categories.count() == 0) {
            List.of("Birthday", "Thank you", "Wedding", "Seasons", "Planners")
                    .forEach(name -> categories.save(new Category(name)));
        }
    }
}
