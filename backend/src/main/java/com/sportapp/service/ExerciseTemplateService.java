package com.sportapp.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.sportapp.entity.ExerciseTemplate;
import com.sportapp.entity.ExerciseSession;
import com.sportapp.mapper.ExerciseTemplateMapper;
import com.sportapp.mapper.ExerciseSessionMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service class for exercise template operations
 */
@Service
@Transactional
public class ExerciseTemplateService extends ServiceImpl<ExerciseTemplateMapper, ExerciseTemplate> {

    @Autowired
    private ExerciseTemplateMapper exerciseTemplateMapper;

    @Autowired
    private ExerciseSessionMapper exerciseSessionMapper;

    // ======================
    // Template CRUD Operations
    // ======================

    /**
     * Get all templates accessible to user (own + public)
     */
    public List<ExerciseTemplate> getAccessibleTemplates(Long userId) {
        return exerciseTemplateMapper.findAccessibleByUserId(userId);
    }

    /**
     * Get user's own templates
     */
    public List<ExerciseTemplate> getUserTemplates(Long userId) {
        return exerciseTemplateMapper.findByUserId(userId);
    }

    /**
     * Get public templates only
     */
    public List<ExerciseTemplate> getPublicTemplates() {
        return exerciseTemplateMapper.findPublicTemplates();
    }

    /**
     * Get templates by category
     */
    public List<ExerciseTemplate> getTemplatesByCategory(Long userId, String category) {
        return exerciseTemplateMapper.findByCategoryAndUserId(userId, category);
    }

    /**
     * Get templates by difficulty level
     */
    public List<ExerciseTemplate> getTemplatesByDifficulty(Long userId, String difficultyLevel) {
        return exerciseTemplateMapper.findByDifficultyAndUserId(userId, difficultyLevel);
    }

    /**
     * Search templates by name or description
     */
    public List<ExerciseTemplate> searchTemplates(Long userId, String searchTerm) {
        return exerciseTemplateMapper.searchByUserIdAndTerm(userId, "%" + searchTerm + "%");
    }

    /**
     * Get popular public templates
     */
    public List<ExerciseTemplate> getPopularTemplates(int limit) {
        return exerciseTemplateMapper.findPopularPublicTemplates(limit);
    }

    /**
     * Get recently used templates by user
     */
    public List<ExerciseTemplate> getRecentlyUsedTemplates(Long userId, int limit) {
        return exerciseTemplateMapper.findRecentlyUsedByUserId(userId, limit);
    }

    /**
     * Get templates by duration range
     */
    public List<ExerciseTemplate> getTemplatesByDuration(Long userId, int minDuration, int maxDuration) {
        return exerciseTemplateMapper.findByDurationRangeAndUserId(userId, minDuration, maxDuration);
    }

    /**
     * Get templates by tags
     */
    public List<ExerciseTemplate> getTemplatesByTag(Long userId, String tag) {
        return exerciseTemplateMapper.findByTagsAndUserId(userId, "%" + tag + "%");
    }

    /**
     * Create new exercise template
     */
    public ExerciseTemplate createTemplate(ExerciseTemplate template, Long userId) {
        template.setUserId(userId);
        template.setUsedCount(0);
        exerciseTemplateMapper.insert(template);
        return template;
    }

    /**
     * Update exercise template (only if user owns it)
     */
    public boolean updateTemplate(ExerciseTemplate template, Long userId) {
        if (!exerciseTemplateMapper.doesUserOwnTemplate(userId, template.getId())) {
            return false;
        }
        template.setUserId(userId); // Ensure user can't change ownership
        exerciseTemplateMapper.updateById(template);
        return true;
    }

    /**
     * Delete exercise template (only if user owns it)
     */
    public boolean deleteTemplate(Long templateId, Long userId) {
        if (!exerciseTemplateMapper.doesUserOwnTemplate(userId, templateId)) {
            return false;
        }
        exerciseTemplateMapper.deleteById(templateId);
        return true;
    }

    /**
     * Get template by ID (if user can access it)
     */
    public ExerciseTemplate getTemplateById(Long templateId, Long userId) {
        if (!exerciseTemplateMapper.canUserAccessTemplate(userId, templateId)) {
            return null;
        }
        return exerciseTemplateMapper.selectById(templateId);
    }

    // ======================
    // Template Usage Operations
    // ======================

    /**
     * Create session from template
     */
    public ExerciseSession createSessionFromTemplate(Long templateId, Long userId, LocalDateTime sessionDate,
                                                    String sessionName, String location, String notes) {
        // Verify user can access template
        if (!exerciseTemplateMapper.canUserAccessTemplate(userId, templateId)) {
            throw new IllegalArgumentException("Template not accessible");
        }

        ExerciseTemplate template = exerciseTemplateMapper.selectById(templateId);
        if (template == null) {
            throw new IllegalArgumentException("Template not found");
        }

        // Create new session based on template
        ExerciseSession session = new ExerciseSession();
        session.setUserId(userId);
        session.setName(sessionName != null ? sessionName : template.getName());
        session.setDate(sessionDate.toLocalDate());
        session.setStartTime(sessionDate.toLocalTime());
        session.setLocation(location);
        session.setNotes(notes);
        session.setStatus("planned");
        session.setEstimatedDurationMinutes(template.getDurationMinutes());

        // Insert session
        exerciseSessionMapper.insert(session);

        // Increment template used count
        exerciseTemplateMapper.incrementUsedCount(templateId);

        return session;
    }

    /**
     * Duplicate template (create copy owned by user)
     */
    public ExerciseTemplate duplicateTemplate(Long templateId, Long userId, String newName) {
        // Verify user can access original template
        if (!exerciseTemplateMapper.canUserAccessTemplate(userId, templateId)) {
            throw new IllegalArgumentException("Template not accessible");
        }

        ExerciseTemplate original = exerciseTemplateMapper.selectById(templateId);
        if (original == null) {
            throw new IllegalArgumentException("Template not found");
        }

        // Create new template as copy
        ExerciseTemplate copy = new ExerciseTemplate();
        copy.setUserId(userId);
        copy.setName(newName != null ? newName : original.getName() + " (Copy)");
        copy.setDescription(original.getDescription());
        copy.setCategory(original.getCategory());
        copy.setDurationMinutes(original.getDurationMinutes());
        copy.setDifficultyLevel(original.getDifficultyLevel());
        copy.setIsPublic(false); // Copies are private by default
        copy.setExerciseData(original.getExerciseData());
        copy.setTags(original.getTags());
        copy.setUsedCount(0);

        exerciseTemplateMapper.insert(copy);
        return copy;
    }

    /**
     * Share template (make public)
     */
    public boolean shareTemplate(Long templateId, Long userId) {
        if (!exerciseTemplateMapper.doesUserOwnTemplate(userId, templateId)) {
            return false;
        }

        ExerciseTemplate template = exerciseTemplateMapper.selectById(templateId);
        if (template == null) {
            return false;
        }

        template.setIsPublic(true);
        exerciseTemplateMapper.updateById(template);
        return true;
    }

    /**
     * Unshare template (make private)
     */
    public boolean unshareTemplate(Long templateId, Long userId) {
        if (!exerciseTemplateMapper.doesUserOwnTemplate(userId, templateId)) {
            return false;
        }

        ExerciseTemplate template = exerciseTemplateMapper.selectById(templateId);
        if (template == null) {
            return false;
        }

        template.setIsPublic(false);
        exerciseTemplateMapper.updateById(template);
        return true;
    }

    // ======================
    // Statistics and Analytics
    // ======================

    /**
     * Get template statistics for user
     */
    public Map<String, Object> getTemplateStats(Long userId) {
        int userTemplates = exerciseTemplateMapper.countByUserId(userId);
        int publicTemplates = exerciseTemplateMapper.countPublicTemplates();
        int accessibleTemplates = getAccessibleTemplates(userId).size();

        return Map.of(
                "userTemplates", userTemplates,
                "publicTemplates", publicTemplates,
                "accessibleTemplates", accessibleTemplates
        );
    }

    /**
     * Get most used templates for user
     */
    public List<ExerciseTemplate> getMostUsedTemplates(Long userId, int limit) {
        return exerciseTemplateMapper.findRecentlyUsedByUserId(userId, limit);
    }

    // ======================
    // Validation Methods
    // ======================

    /**
     * Check if user can access template
     */
    public boolean canUserAccessTemplate(Long userId, Long templateId) {
        return exerciseTemplateMapper.canUserAccessTemplate(userId, templateId);
    }

    /**
     * Check if user owns template
     */
    public boolean doesUserOwnTemplate(Long userId, Long templateId) {
        return exerciseTemplateMapper.doesUserOwnTemplate(userId, templateId);
    }

    /**
     * Validate template data before saving
     */
    public boolean isValidTemplate(ExerciseTemplate template) {
        return template.getName() != null && !template.getName().trim().isEmpty() &&
               template.getCategory() != null && !template.getCategory().trim().isEmpty() &&
               template.getExerciseData() != null && !template.getExerciseData().trim().isEmpty() &&
               template.getDifficultyLevel() != null &&
               (template.getDurationMinutes() == null || template.getDurationMinutes() > 0);
    }
}