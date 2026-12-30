package com.sc.clinic.repository

import com.sc.clinic.dto.UserProfileDto
import com.sc.clinic.entity.UserProfile
import com.sc.clinic.entity.UserRole
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface UserProfileRepository : JpaRepository<UserProfile, Long> {

    @Query(
        """
        select u from UserProfile u
        where lower(u.email) = lower(:email) 
        and u.company.id = :companyId
        and u.active = true """
    )
    fun findByCompanyIdAndEmail(companyId: Long, email: String): List<UserProfile>

    @Query(
        """
        select up.userRoles from UserProfile up
        where up.company.id = :companyId 
        and lower(up.email) = lower(:email)
        and up.active = true """
    )
    fun findRolesByCompanyAndEmail(companyId: Long, email: String): List<UserRole>

    @Query(
        """
        select new com.sc.clinic.dto.UserProfileDto(u) 
        from UserProfile u
        where u.company.id = :companyId
        and u.active = true """
    )
    fun findByCompanyId(companyId: Long): List<UserProfileDto>

    @Query(
        """
        select u from UserProfile u
        join u.employeeGroup eg
        where u.company.id = :companyId 
        and eg.id = :groupId
        and u.active = true
        order by u.firstName, u.lastName"""
    )
    fun findActiveByCompanyIdAndEmployeeGroupId(companyId: Long, groupId: Long): List<UserProfile>

    @Query(
        """
        select u from UserProfile u
        join u.employeeGroup eg
        where u.company.id = :companyId 
        and eg.id = :groupId
        and u.active = false
        order by u.firstName, u.lastName"""
    )
    fun findInactiveByCompanyIdAndEmployeeGroupId(companyId: Long, groupId: Long): List<UserProfile>

    @Query(
        """
        select u from UserProfile u
        join u.employeeGroup eg
        where u.company.id = :companyId 
        and eg.id = :groupId
        order by u.firstName, u.lastName"""
    )
    fun findAllByCompanyIdAndEmployeeGroupId(companyId: Long, groupId: Long): List<UserProfile>


    @Query(
        """
        select case when count(u) > 0 then true else false end 
        from UserProfile u 
        join u.employeeGroup eg
        where u.company.id = :companyId 
        and eg.id = :groupId
        and u.active = true """
    )
    fun hasByCompanyIdAndEmployeeGroupId(companyId: Long, groupId: Long): Boolean

    @Query(
        """
        select u from UserProfile u 
        join u.employeeTypes et
        where et.id = :typeId
        and u.active = true """
    )
    fun findUsersByEmployeeType(typeId: Long): List<UserProfile>


    @Query(
        """
    select u from UserProfile u
    join u.employeeGroup eg
    left join Schedule s on s.userProfile.id = u.id and s.operationDay.id = :operationDayId
    where u.company.id = :companyId
    and eg.id = :groupId
    and (:scheduled = true and s.id is not null
         or :scheduled = false and s.id is null)
    and u.active = true
    order by u.firstName, u.lastName"""
    )
    fun findGroupScheduledUsers(
        companyId: Long,
        groupId: Long,
        operationDayId: Long,
        scheduled: Boolean
    ): List<UserProfile>
}

