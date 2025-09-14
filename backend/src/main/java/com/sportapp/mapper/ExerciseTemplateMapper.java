package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.ExerciseTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * Mapper interface for ExerciseTemplate entity
 */
@Mapper
public interface ExerciseTemplateMapper extends BaseMapper<ExerciseTemplate> {

    /**
     * Find templates by user ID (includes user's private templates)
     */
    @Select("SELECT * FROM exercise_templates WHERE user_id = #{userId} AND deleted = 0 ORDER BY updated_at DESC")
    List<ExerciseTemplate> findByUserId(@Param("userId") Long userId);

    /**
     * Find public templates (accessible by all users)
     */
    @Select("SELECT * FROM exercise_templates WHERE is_public = 1 AND deleted = 0 ORDER BY used_count DESC, updated_at DESC")
    List<ExerciseTemplate> findPublicTemplates();

    /**
     * Find accessible templates for user (user's private + public templates)
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND deleted = 0 ORDER BY user_id = #{userId} DESC, used_count DESC, updated_at DESC")
    List<ExerciseTemplate> findAccessibleByUserId(@Param("userId") Long userId);

    /**
     * Find templates by category for a user
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND category = #{category} AND deleted = 0 ORDER BY user_id = #{userId} DESC, used_count DESC")
    List<ExerciseTemplate> findByCategoryAndUserId(@Param("userId") Long userId, @Param("category") String category);

    /**
     * Find templates by difficulty level for a user
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND difficulty_level = #{difficultyLevel} AND deleted = 0 ORDER BY user_id = #{userId} DESC, used_count DESC")
    List<ExerciseTemplate> findByDifficultyAndUserId(@Param("userId") Long userId, @Param("difficultyLevel") String difficultyLevel);

    /**
     * Search templates by name or description
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND (name LIKE #{searchTerm} OR description LIKE #{searchTerm}) AND deleted = 0 ORDER BY user_id = #{userId} DESC, used_count DESC")
    List<ExerciseTemplate> searchByUserIdAndTerm(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Find most popular public templates
     */
    @Select("SELECT * FROM exercise_templates WHERE is_public = 1 AND deleted = 0 ORDER BY used_count DESC LIMIT #{limit}")
    List<ExerciseTemplate> findPopularPublicTemplates(@Param("limit") int limit);

    /**
     * Find recently used templates by user
     */
    @Select("SELECT * FROM exercise_templates WHERE user_id = #{userId} AND deleted = 0 AND used_count > 0 ORDER BY updated_at DESC LIMIT #{limit}")
    List<ExerciseTemplate> findRecentlyUsedByUserId(@Param("userId") Long userId, @Param("limit") int limit);

    /**
     * Find templates by duration range
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND duration_minutes BETWEEN #{minDuration} AND #{maxDuration} AND deleted = 0 ORDER BY user_id = #{userId} DESC, duration_minutes ASC")
    List<ExerciseTemplate> findByDurationRangeAndUserId(@Param("userId") Long userId, @Param("minDuration") int minDuration, @Param("maxDuration") int maxDuration);

    /**
     * Increment used count for template
     */
    @Update("UPDATE exercise_templates SET used_count = used_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = #{templateId}")
    int incrementUsedCount(@Param("templateId") Long templateId);

    /**
     * Count templates created by user
     */
    @Select("SELECT COUNT(*) FROM exercise_templates WHERE user_id = #{userId} AND deleted = 0")
    int countByUserId(@Param("userId") Long userId);

    /**
     * Count public templates
     */
    @Select("SELECT COUNT(*) FROM exercise_templates WHERE is_public = 1 AND deleted = 0")
    int countPublicTemplates();

    /**
     * Find templates by tags (for template discovery)
     */
    @Select("SELECT * FROM exercise_templates WHERE (user_id = #{userId} OR is_public = 1) AND tags LIKE #{tagPattern} AND deleted = 0 ORDER BY user_id = #{userId} DESC, used_count DESC")
    List<ExerciseTemplate> findByTagsAndUserId(@Param("userId") Long userId, @Param("tagPattern") String tagPattern);

    /**
     * Check if user can access template (owns it or it's public)
     */
    @Select("SELECT COUNT(*) > 0 FROM exercise_templates WHERE id = #{templateId} AND (user_id = #{userId} OR is_public = 1) AND deleted = 0")
    boolean canUserAccessTemplate(@Param("userId") Long userId, @Param("templateId") Long templateId);

    /**
     * Check if user owns template
     */
    @Select("SELECT COUNT(*) > 0 FROM exercise_templates WHERE id = #{templateId} AND user_id = #{userId} AND deleted = 0")
    boolean doesUserOwnTemplate(@Param("userId") Long userId, @Param("templateId") Long templateId);
}