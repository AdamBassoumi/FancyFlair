package fancyflair.product;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import fancyflair.common.ApiError;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

/** Keeps the pictures of the products in a folder, under names that we choose. */
@Component
class ImageStore {

    static final String URL = "/api/images/";

    private static final Map<String, String> EXTENSIONS = Map.of("png", ".png", "jpeg", ".jpg");
    private static final Pattern OUR_NAME = Pattern.compile("[0-9a-f-]{36}\\.(png|jpg)");

    private final Path folder;

    ImageStore(@Value("${fancyflair.uploads}") Path folder) throws IOException {
        this.folder = Files.createDirectories(folder);
    }

    String save(MultipartFile file) {
        String name = UUID.randomUUID() + extension(file);
        try (InputStream content = file.getInputStream()) {
            Files.copy(content, folder.resolve(name));
        } catch (IOException e) {
            throw new IllegalStateException("The picture could not be saved", e);
        }
        return URL + name;
    }

    Resource open(String name) {
        Path file = folder.resolve(name);
        if (!OUR_NAME.matcher(name).matches() || !Files.exists(file)) {
            throw ApiError.notFound("picture");
        }
        return new FileSystemResource(file);
    }

    void delete(String url) {
        if (!url.startsWith(URL)) {
            return;
        }
        try {
            Files.deleteIfExists(folder.resolve(url.substring(URL.length())));
        } catch (IOException e) {
            throw new IllegalStateException("The picture could not be deleted", e);
        }
    }

    /** Looks at the content, because the name and type sent by a browser can be anything. */
    private String extension(MultipartFile file) {
        try (ImageInputStream content = ImageIO.createImageInputStream(file.getInputStream())) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(content);
            if (readers.hasNext()) {
                String extension = EXTENSIONS.get(readers.next().getFormatName().toLowerCase());
                if (extension != null) {
                    return extension;
                }
            }
        } catch (IOException e) {
            // Not a picture: same answer as below.
        }
        throw ApiError.invalid("The picture must be a PNG or JPEG file.");
    }
}
