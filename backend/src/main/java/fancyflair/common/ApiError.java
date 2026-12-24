package fancyflair.common;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** A problem whose message can be shown to the person using the site. */
public class ApiError extends ResponseStatusException {

    public ApiError(HttpStatus status, String message) {
        super(status, message);
    }

    public static ApiError notFound(String what) {
        return new ApiError(HttpStatus.NOT_FOUND, "This " + what + " does not exist any more.");
    }

    public static ApiError invalid(String message) {
        return new ApiError(HttpStatus.BAD_REQUEST, message);
    }

    public static ApiError conflict(String message) {
        return new ApiError(HttpStatus.CONFLICT, message);
    }
}
