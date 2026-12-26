package com.sc.clinic.service

import com.sc.clinic.dto.UserProfileDto
import com.sc.clinic.entity.Company
import com.sc.clinic.entity.UserProfile
import com.sc.clinic.exception.ScException
import com.sc.clinic.repository.UserProfileRepository
import com.sc.clinic.service.security.PasswordValidator
import com.sc.clinic.service.security.PermissionValidator
import com.sc.clinic.service.security.RefreshTokenCleanupService
import org.junit.jupiter.api.Assertions.assertFalse
import org.junit.jupiter.api.Assertions.assertThrows
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.mockito.Mockito
import org.springframework.security.crypto.password.PasswordEncoder
import java.util.Optional

class UserProfileActiveTest {
    private val repository = Mockito.mock(UserProfileRepository::class.java)
    private val companyService = Mockito.mock(CompanyService::class.java)
    private val employeeTypeService = Mockito.mock(EmployeeTypeService::class.java)
    private val company = Company(1L, "Company", "company", true)
    private lateinit var user: UserProfile
    private lateinit var service: UserProfileService

    @BeforeEach
    fun setUp() {
        user = UserProfile(2L, "person@example.com", null, null, null, null, company)
        Mockito.`when`(companyService.findById(1L)).thenReturn(company)
        Mockito.`when`(repository.findById(2L)).thenReturn(Optional.of(user))
        Mockito.`when`(repository.save(user)).thenReturn(user)
        Mockito.`when`(employeeTypeService.employeeTypesByDto(emptyList())).thenReturn(mutableSetOf())
        service = UserProfileService(
            repository,
            Mockito.mock(UserRoleService::class.java),
            Mockito.mock(PasswordEncoder::class.java),
            employeeTypeService,
            Mockito.mock(EmployeeGroupService::class.java),
            companyService,
            Mockito.mock(ScheduleService::class.java),
            Mockito.mock(PasswordValidator::class.java),
            Mockito.mock(RefreshTokenCleanupService::class.java),
            PermissionValidator()
        )
    }

    @Test
    fun `admin can deactivate and reactivate a user`() {
        val dto = UserProfileDto(user)
        dto.active = false
        assertFalse(service.saveUserEmployee(1L, dto, 1L, listOf("ADMIN"), false).active)
        dto.active = true
        assertTrue(service.saveUserEmployee(1L, dto, 1L, listOf("ADMIN"), false).active)
    }

    @Test
    fun `basic user cannot change active status but can save unchanged status`() {
        val dto = UserProfileDto(user)
        dto.active = false
        assertThrows(ScException::class.java) {
            service.saveUserEmployee(1L, dto, 2L, listOf("BASIC_USER"), false)
        }
        assertTrue(user.active)
        dto.active = true
        assertTrue(service.saveUserEmployee(1L, dto, 2L, listOf("BASIC_USER"), false).active)
    }

    @Test
    fun `admin cannot change their own active status but can save unchanged status`() {
        val dto = UserProfileDto(user)
        dto.active = false
        assertThrows(ScException::class.java) {
            service.saveUserEmployee(1L, dto, 2L, listOf("ADMIN"), false)
        }
        assertTrue(user.active)
        dto.active = true
        assertTrue(service.saveUserEmployee(1L, dto, 2L, listOf("ADMIN"), false).active)
    }
}
