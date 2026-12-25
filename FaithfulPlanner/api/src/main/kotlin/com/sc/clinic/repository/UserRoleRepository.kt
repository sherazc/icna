package com.sc.clinic.repository

import com.sc.clinic.entity.UserRole
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface UserRoleRepository : JpaRepository<UserRole, Long> {
    fun findByRoleName(name: String): UserRole?

    @Query("""
        select up.userRoles from UserProfile up
        where up.id = :userProfileId
    """)
    fun findByUserProfileId(@Param("userProfileId") userProfileId: Long): List<UserRole>
}

