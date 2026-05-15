package service

import (
	"errors"

	"github.com/industrix/todo-backend/internal/model"
	"github.com/industrix/todo-backend/internal/repository"
)

type TodoService interface {
	GetAll(filter model.TodoFilter) (*model.TodoListResponse, error)
	GetByID(id uint) (*model.Todo, error)
	Create(req model.CreateTodoRequest) (*model.Todo, error)
	Update(id uint, req model.UpdateTodoRequest) (*model.Todo, error)
	Delete(id uint) error
	ToggleComplete(id uint) (*model.Todo, error)
}

type todoService struct {
	repo         repository.TodoRepository
	categoryRepo repository.CategoryRepository
}

func NewTodoService(repo repository.TodoRepository, categoryRepo repository.CategoryRepository) TodoService {
	return &todoService{repo: repo, categoryRepo: categoryRepo}
}

func (s *todoService) GetAll(filter model.TodoFilter) (*model.TodoListResponse, error) {
	todos, total, err := s.repo.FindAll(filter)
	if err != nil {
		return nil, err
	}

	limit := filter.Limit
	if limit < 1 {
		limit = 10
	}
	page := filter.Page
	if page < 1 {
		page = 1
	}

	totalPages := repository.CalcTotalPages(total, limit)

	return &model.TodoListResponse{
		Data: todos,
		Pagination: model.PaginationMeta{
			CurrentPage: page,
			PerPage:     limit,
			Total:       total,
			TotalPages:  totalPages,
		},
	}, nil
}

func (s *todoService) GetByID(id uint) (*model.Todo, error) {
	todo, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("todo not found")
	}
	return todo, nil
}

func (s *todoService) Create(req model.CreateTodoRequest) (*model.Todo, error) {
	if req.CategoryID != nil {
		if _, err := s.categoryRepo.FindByID(*req.CategoryID); err != nil {
			return nil, errors.New("category not found")
		}
	}

	priority := req.Priority
	if priority == "" {
		priority = model.PriorityMedium
	}

	todo := &model.Todo{
		Title:       req.Title,
		Description: req.Description,
		Priority:    priority,
		DueDate:     req.DueDate,
		CategoryID:  req.CategoryID,
	}

	if err := s.repo.Create(todo); err != nil {
		return nil, err
	}

	return s.repo.FindByID(todo.ID)
}

func (s *todoService) Update(id uint, req model.UpdateTodoRequest) (*model.Todo, error) {
	todo, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("todo not found")
	}

	if req.CategoryID != nil {
		if _, err := s.categoryRepo.FindByID(*req.CategoryID); err != nil {
			return nil, errors.New("category not found")
		}
		todo.CategoryID = req.CategoryID
	}

	if req.Title != "" {
		todo.Title = req.Title
	}
	if req.Description != "" {
		todo.Description = req.Description
	}
	if req.Priority != "" {
		todo.Priority = req.Priority
	}
	if req.DueDate != nil {
		todo.DueDate = req.DueDate
	}
	if req.Completed != nil {
		todo.Completed = *req.Completed
	}

	if err := s.repo.Update(todo); err != nil {
		return nil, err
	}

	return s.repo.FindByID(todo.ID)
}

func (s *todoService) Delete(id uint) error {
	if _, err := s.repo.FindByID(id); err != nil {
		return errors.New("todo not found")
	}
	return s.repo.Delete(id)
}

func (s *todoService) ToggleComplete(id uint) (*model.Todo, error) {
	todo, err := s.repo.ToggleComplete(id)
	if err != nil {
		return nil, errors.New("todo not found")
	}
	return todo, nil
}
