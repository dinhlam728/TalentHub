package com.talenthub.modules.job.repository;

import com.talenthub.modules.job.entity.Job;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;

public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    Page<Job> findByRecruiterId(long recruiterId, Pageable pageable);

    Optional<Job> findByIdAndRecruiterId(long id, long recruiterId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Job> findForUpdateByIdAndRecruiterId(long id, long recruiterId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Job> findForUpdateById(long id);

    Optional<Job> findByIdAndStatusAndDeadlineAtAfter(long id, Job.Status status, LocalDateTime now);
}
