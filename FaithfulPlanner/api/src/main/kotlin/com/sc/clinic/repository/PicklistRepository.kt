package com.sc.clinic.repository

import com.sc.clinic.entity.PicklistOption
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PicklistRepository : JpaRepository<PicklistOption, Long> {

    fun findByPicklistGroupPicklistGroupName(picklistGroupName: String): List<PicklistOption>
}
