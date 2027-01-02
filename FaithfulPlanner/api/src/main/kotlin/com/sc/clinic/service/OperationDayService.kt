package com.sc.clinic.service

import com.sc.clinic.dto.OperationDayDto
import com.sc.clinic.dto.OperationDayTeamDto
import com.sc.clinic.entity.OperationDay
import com.sc.clinic.exception.ScException
import com.sc.clinic.repository.OperationDayRepository
import com.sc.clinic.service.notification.OperationDayCreateNotification
import com.sc.clinic.util.DateUtils
import jakarta.transaction.Transactional
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import java.time.LocalDate

@Service
class OperationDayService(
    private val scheduleService: ScheduleService,
    private val operationDayRepository: OperationDayRepository,
    private val companyService: CompanyService,
    private val operationDayTeamService: OperationDayTeamService,
    private val operationDayCreateNotification: OperationDayCreateNotification,
) {

    companion object {
        private val logger = LoggerFactory.getLogger(OperationDayService::class.java)
    }

    @Transactional
    fun save(companyId: Long, operationDayDto: OperationDayDto, sendEmailNotification: Boolean): OperationDayDto {
        logger.debug("Saving OperationDay. CompanyId:${companyId}, OperationDay:${operationDayDto.serviceDateString}")

        // Validate
        val serviceDate: LocalDate = DateUtils.isoToDate(operationDayDto.serviceDateString)
            ?: throw ScException("Invalid operation date format: ${operationDayDto.serviceDateString}")

        val existingOperationDays = operationDayRepository.findByCompanyIdAndOperationDay(companyId, serviceDate)
        if ( existingOperationDays.isNotEmpty() && operationDayDto.id != existingOperationDays.get(0).id) {
            throw ScException("Operation date already exists ${DateUtils.isoToUs(operationDayDto.serviceDateString)}")
        }

        // Create OperationDay Object
        val operationDayDtoId = operationDayDto.id
        val operationDay: OperationDay = if (operationDayDtoId != null) {
            val foundOperationDay: OperationDay = operationDayRepository.findById(operationDayDtoId)
                .orElseThrow { ScException("Failed to find Operation Date by Id: $operationDayDtoId") }
            foundOperationDay.serviceDate = serviceDate
            foundOperationDay.notes = operationDayDto.notes
            foundOperationDay.serviceHours = operationDayDto.serviceHours
            foundOperationDay
        } else {
            val company = companyService.findById(companyId)
            OperationDay(null, company, serviceDate, operationDayDto.notes, serviceHours = operationDayDto.serviceHours)
        }

        // Save
        val savedOperationDay = operationDayRepository.save(operationDay)
        val savedOperationDayTeams = operationDayTeamService.save(savedOperationDay, operationDayDto.requiredOperationDayTeams)

        if (sendEmailNotification && LocalDate.now().isBefore(savedOperationDay.serviceDate)) {
            operationDayCreateNotification.sendNotification(savedOperationDay)
        } else if (!sendEmailNotification) {
            logger.info("Not sending email notification. Disabled by request.")
        } else {
            logger.info("Not sending email notification. Operation date is already passed. {}", savedOperationDay.serviceDate)
        }

        // Convert response DTOs
        val savedOperationDayDto = OperationDayDto(savedOperationDay)
        savedOperationDayDto.requiredOperationDayTeams = savedOperationDayTeams.map { OperationDayTeamDto(it) }.toList()
        logger.debug("Successfully saved OperationDay. Id:${operationDay.id}")
        return savedOperationDayDto
    }

    fun getByDate(companyId: Long, dateString: String): List<OperationDayDto> {
        return DateUtils.isoToDate(dateString)
            ?.let { operationDayRepository.findByCompanyIdAndOperationDay(companyId, it) }
            ?: listOf()
    }

    @Transactional
    fun delete(companyId: Long, operationDayId: Long): Boolean {
        logger.info("Deleting Operation Date. OperationDayId = {}", operationDayId)
        val deletedSchedules = scheduleService.deleteOperationDayAllSchedules(operationDayId)
        logger.info("Deleted Operation {} schedules of operationDayId {}", deletedSchedules, operationDayId)
        val deletedByOperationDay = operationDayTeamService.deleteByOperationDayId(operationDayId)
        logger.info("Deleted Operation {} operation day team of operationDayId {}", deletedByOperationDay, operationDayId)
        operationDayRepository.deleteById(operationDayId)
        return true
    }

    fun getByCompanyId(companyId: Long): List<OperationDayDto> =
        operationDayRepository.getByCompanyId(companyId)

    fun findByTeamId(teamId: Long) = operationDayRepository.findByTeamId(teamId)
}