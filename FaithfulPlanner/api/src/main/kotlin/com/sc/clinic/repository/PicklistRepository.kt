package com.sc.clinic.repository

import com.sc.clinic.dto.PicklistOptionDto
import com.sc.clinic.entity.PicklistOption
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.stereotype.Repository

@Repository
interface PicklistRepository : JpaRepository<PicklistOption, Long> {

    @Query("""
        select new com.sc.clinic.dto.PicklistOptionDto(p) from PicklistOption p
        join PicklistGroup pg on pg.picklistGroupName = p.picklistGroup.picklistGroupName
        where pg.picklistGroupName = :picklistGroupName
    """)
    fun findByPicklistGroupName(picklistGroupName: String): List<PicklistOptionDto>
}
