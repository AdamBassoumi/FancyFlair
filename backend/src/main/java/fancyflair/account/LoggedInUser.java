package fancyflair.account;

import java.util.List;

import lombok.Getter;
import org.springframework.security.core.userdetails.User;

@Getter
public class LoggedInUser extends User {

    private final Long id;

    public LoggedInUser(Account account) {
        super(account.getEmail(), account.getPasswordHash(), List.of());
        this.id = account.getId();
    }
}
