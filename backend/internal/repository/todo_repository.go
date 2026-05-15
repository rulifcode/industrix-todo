package repository

import (
	"math"

	"github.com/industrix/todo-backend/internal/model"
	"gorm.io/gorm"
)

type TodoRepository interface {
	FindAll(filter model.TodoFilter) ([]model.Todo, int64, error)
	FindByID(id uint) (*model.Todo, error)
	Create(todo *model.Todo) error
	Update(todo *model.Todo) error
	Delete(id uint) error
	ToggleComplete(id uint) (*model.Todo, error)
}

type todoRepository struct {
	db *gorm.DB
}

func NewTodoRepository(db *gorm.DB) TodoRepository {
	return &todoRepository{db: db}
}

func (r *todoRepository) FindAll(filter model.TodoFilter) ([]model.Todo, int64, error) {
	var todos []model.Todo
	var total int64

	query := r.db.Model(&model.Todo{}).Preload("Category")

	// Search by title
	if filter.Search != "" {
		query = query.Where("title ILIKE ?", "%"+filter.Search+"%")
	}

	// Filter by completion status
	if filter.Completed != nil {
		query = query.Where("completed = ?", *filter.Completed)
	}

	// Filter by category
	if filter.CategoryID != nil {
		query = query.Where("category_id = ?", *filter.CategoryID)
	}

	// Filter by priority
	if filter.Priority != "" {
		query = query.Where("priority = ?", filter.Priority)
	}

	// Count total before pagination
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// Sorting
	sortBy := "created_at"
	sortOrder := "DESC"
	allowedSortFields := map[string]bool{
		"created_at": true, "updated_at": true,
		"title": true, "priority": true, "due_date": true,
	}
	if allowedSortFields[filter.SortBy] {
		sortBy = filter.SortBy
	}
	if filter.SortOrder == "asc" || filter.SortOrder == "ASC" {
		sortOrder = "ASC"
	}
	query = query.Order(sortBy + " " + sortOrder)

	// Pagination
	page := filter.Page
	limit := filter.Limit
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}
	offset := (page - 1) * limit
	query = query.Offset(offset).Limit(limit)

	if err := query.Find(&todos).Error; err != nil {
		return nil, 0, err
	}

	return todos, total, nil
}

func (r *todoRepository) FindByID(id uint) (*model.Todo, error) {
	var todo model.Todo
	if err := r.db.Preload("Category").First(&todo, id).Error; err != nil {
		return nil, err
	}
	return &todo, nil
}

func (r *todoRepository) Create(todo *model.Todo) error {
	return r.db.Create(todo).Error
}

func (r *todoRepository) Update(todo *model.Todo) error {
	return r.db.Save(todo).Error
}

func (r *todoRepository) Delete(id uint) error {
	return r.db.Delete(&model.Todo{}, id).Error
}

func (r *todoRepository) ToggleComplete(id uint) (*model.Todo, error) {
	todo, err := r.FindByID(id)
	if err != nil {
		return nil, err
	}
	todo.Completed = !todo.Completed
	if err := r.db.Save(todo).Error; err != nil {
		return nil, err
	}
	return todo, nil
}

func CalcTotalPages(total int64, limit int) int {
	if limit <= 0 {
		return 0
	}
	return int(math.Ceil(float64(total) / float64(limit)))
}
