package com.talenthub.modules.auth.dto.response;

import com.talenthub.modules.auth.entity.AccountRole;
import com.talenthub.modules.auth.entity.UserAccount;

public record AccountResponse(Long id, String email, AccountRole role) {
    public static AccountResponse from(UserAccount account) {
        return new AccountResponse(account.id(), account.email(), account.role());
    }
}
