package fancyflair.common;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/** Every error has the same shape: {@code {"message": "..."}}. */
@RestControllerAdvice
class ErrorHandler {

    @ExceptionHandler
    ResponseEntity<Map<String, String>> handle(ApiError error) {
        return ResponseEntity.status(error.getStatusCode()).body(Map.of("message", error.getReason()));
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> handle(BindException error) {
        return ResponseEntity.badRequest()
                .body(Map.of("message", error.getAllErrors().get(0).getDefaultMessage()));
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> handle(MaxUploadSizeExceededException error) {
        return ResponseEntity.status(413).body(Map.of("message", "The picture is larger than 5 MB."));
    }
}
