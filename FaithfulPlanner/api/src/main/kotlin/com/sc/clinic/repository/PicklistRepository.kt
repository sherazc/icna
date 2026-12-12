package com.sc.clinic.repository

import com.sc.clinic.entity.Picklist
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PicklistRepository : JpaRepository<Picklist, Long> {

    fun findByPicklistGroupPicklistGroupName(picklistGroupName: String): List<Picklist>
}
