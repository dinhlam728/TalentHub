package com.talenthub.application.persistence;

import com.talenthub.application.persistence.JobApplication.Status;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByJobIdAndCandidateId(long jobId, long candidateId);

    Page<ApplicationListItem> findByCandidateId(long candidateId, Pageable pageable);

    Optional<JobApplication> findByIdAndCandidateId(long id, long candidateId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<JobApplication> findForUpdateByIdAndCandidateId(long id, long candidateId);

    @Query("""
            select new com.talenthub.application.persistence.ApplicationListItem(a.id, a.jobId, a.status, a.appliedAt)
            from JobApplication a
            where a.jobId in (select j.id from Job j where j.recruiterId = :recruiterId)
              and (:jobId is null or a.jobId = :jobId)
              and (:status is null or a.status = :status)
            """)
    Page<ApplicationListItem> findForRecruiter(long recruiterId, Long jobId, Status status, Pageable pageable);

    @Query("""
            select a from JobApplication a
            where a.id = :id and a.jobId in (select j.id from Job j where j.recruiterId = :recruiterId)
            """)
    Optional<JobApplication> findByIdForRecruiter(long id, long recruiterId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select a from JobApplication a
            where a.id = :id and a.jobId in (select j.id from Job j where j.recruiterId = :recruiterId)
            """)
    Optional<JobApplication> findForUpdateByIdForRecruiter(long id, long recruiterId);
}
