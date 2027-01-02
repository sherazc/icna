package com.sc.clinic.repository

import com.sc.clinic.dto.EmployeeGroupDto
import com.sc.clinic.entity.EmployeeGroup
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface EmployeeGroupRepository : JpaRepository<EmployeeGroup, Long> {
    fun countByCompanyId(companyId: Long): Long
    fun findByCompanyId(companyId: Long): List<EmployeeGroup>

    @Query(
        """
        SELECT new com.sc.clinic.dto.EmployeeGroupDto(eg.id, eg.groupName, eg.enableEmailNotification, eg.emoji, eg.sortPriority) 
        FROM EmployeeGroup eg 
        WHERE eg.company.id = :companyId
        order by eg.groupName """)
    fun findGroupsDto(companyId: Long): List<EmployeeGroupDto>

    @Query(
        """
        SELECT new com.sc.clinic.dto.EmployeeGroupDto(eg.id, eg.groupName, eg.enableEmailNotification, eg.emoji, eg.sortPriority) 
        FROM EmployeeGroup eg 
        WHERE eg.id = :groupId """)
    fun findGroupDto(groupId: Long): EmployeeGroupDto?

    @Query(
        """
        SELECT eg.id 
        FROM EmployeeGroup eg 
        WHERE eg.company.id = :companyId
        and eg.enableEmailNotification = true """)
    fun findEmailEnabledGroupIds(companyId: Long): List<Long>
}

