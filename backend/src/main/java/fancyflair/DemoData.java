package fancyflair;

import java.math.BigDecimal;
import java.time.LocalDate;

import fancyflair.account.Account;
import fancyflair.account.AccountService;
import fancyflair.product.Category;
import fancyflair.product.CategoryRepository;
import fancyflair.product.Product;
import fancyflair.product.ProductRepository;
import fancyflair.product.Review;
import fancyflair.shop.Shop;
import fancyflair.shop.ShopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Made-up people, shops and cards. The card pictures are in frontend/src/assets/demo. */
@Component
@Profile("demo")
@RequiredArgsConstructor
class DemoData implements CommandLineRunner {

    private static final String PASSWORD = "demo-demo";

    private final AccountService accounts;
    private final CategoryRepository categories;
    private final ShopRepository shops;
    private final ProductRepository products;

    @Override
    @Transactional
    public void run(String... args) {
        Account lina = accounts.register("Lina", "demo@example.com", PASSWORD);
        Account noah = accounts.register("Noah", "noah@example.com", PASSWORD);
        Account mia = accounts.register("Mia", "mia@example.com", PASSWORD);

        Category birthday = categories.findByName("Birthday");
        Category thanks = categories.findByName("Thank you");
        Category wedding = categories.findByName("Wedding");
        Category season = categories.findByName("Seasons");
        Category planner = categories.findByName("Planners");

        Shop paper = shops.save(new Shop("Paper Pocket",
                "Bright cards for people who forget birthdays until the same morning.", noah));
        Shop quiet = shops.save(new Shop("Quiet Desk",
                "Calm planners and stationery to print at home.", mia));

        Product candles = add(paper, birthday, "Three candles", "4.50", "candles", 21,
                "A loud birthday card with room for a long message inside. Prints on one A4 sheet, folded once.");
        add(paper, birthday, "Balloon pair", "3.90", "balloons", 9,
                "Two balloons that refuse to let go of each other. For a sister, a brother or a best friend.");
        Product sun = add(paper, season, "Slow sunrise", "3.50", "sunrise", 4,
                "The first morning of the year, with nobody awake yet. Blank inside.");
        add(paper, season, "Night firs", "3.50", "firs", 2,
                "Three firs, one star and a lot of quiet. A winter card that also works after the holidays.");
        Product flowers = add(quiet, thanks, "Thank-you stems", "4.00", "stems", 16,
                "Four stems for the neighbour who watered yours. A5, folded, with a matching envelope to cut out.");
        Product rings = add(quiet, wedding, "Two rings", "6.00", "rings", 12,
                "An invitation with space for names, place and date. Comes as a high-resolution picture to print.");
        Product week = add(quiet, planner, "One calm week", "5.50", "week", 7,
                "Seven columns and one big box for the only thing that matters this week. A4, landscape or portrait.");
        add(quiet, planner, "Tiny habits", "2.90", "habits", 1,
                "Thirty-one dots a month. Fill one, feel good, do it again tomorrow.");

        review(candles, lina, 5, "Printed it ten minutes before the party. Nobody noticed.");
        review(candles, mia, 4, "Lovely colours. Use thick paper.");
        review(flowers, lina, 5, "My neighbour put it on the fridge.");
        review(week, noah, 4, "Simple, and it stays simple.");
        review(rings, noah, 5, "We changed the date twice and it still looked good.");

        accounts.setWished(lina.getId(), sun.getId(), true);
        accounts.setWished(lina.getId(), rings.getId(), true);
        accounts.setFollowed(lina.getId(), quiet.getId(), true);
    }

    private Product add(
            Shop shop, Category category, String name, String price, String picture, int daysAgo, String description) {
        Product product = new Product(shop, LocalDate.now().minusDays(daysAgo));
        product.describe(name, description, new BigDecimal(price), category);
        product.showImage("/assets/demo/" + picture + ".svg");
        return products.save(product);
    }

    private void review(Product product, Account author, int rating, String text) {
        product.getReviews().add(new Review(product, author, text, rating));
    }
}
