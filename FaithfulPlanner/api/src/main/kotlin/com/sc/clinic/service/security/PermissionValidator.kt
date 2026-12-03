package com.sc.clinic.service.security

import com.sc.clinic.exception.ScException
import org.springframework.stereotype.Component

@Component
class PermissionValidator {

    fun hasRoles(selfRoles: List<String>?, shouldHaveRoles: List<String>?): Boolean {
        if (selfRoles == null) return false
        if (shouldHaveRoles == null) return true
        return selfRoles.containsAll(shouldHaveRoles)
    }

    fun isSelfOrHasRoles(
        selfUserProfileId: Long?,
        selfRoles: List<String>?,
        modifyUserProfileId: Long?,
        shouldHaveRoles: List<String>?): Boolean {

        if (modifyUserProfileId != null && selfUserProfileId != null && modifyUserProfileId == selfUserProfileId) {
            return true
        }

        val shouldHaveRolesTemp = shouldHaveRoles ?: listOf()
        val selfRolesTemp = selfRoles ?: listOf()

        return shouldHaveRolesTemp.all { role -> selfRolesTemp.contains(role) }
    }

    fun validateSelfOrHasRoles(
        selfUserProfileId: Long?,
        selfRoles: List<String>?,
        modifyUserProfileId: Long?,
        shouldHaveRoles: List<String>?) {
        val valid = isSelfOrHasRoles(selfUserProfileId, selfRoles, modifyUserProfileId, shouldHaveRoles)
        if (!valid) {
            throw ScException("Authentication failed. You can modify your own user or should be an admin.")
        }
    }
}