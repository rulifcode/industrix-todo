package service

import (
	"errors"

	"github.com/industrix/todo-backend/internal/model"
	"github.com/industrix/todo-backend/internal/repository"
)

type CategoryService interface {
	GetAll() ([]model.Category, error)
	GetByID(id uint) (*model.Category, error)
	Create(req model.CreateCategoryRequest) (*model.Category, error)
	Update(id uint, req model.UpdateCategoryRequest) (*model.Category, error)
	Delete(id uint) error
}

type categoryService struct {
	repo repository.CategoryRepository
}

func NewCategoryService(repo repository.CategoryRepository) CategoryService {
	return &categoryService{repo: repo}
}

func (s *categoryService) GetAll() ([]model.Category, error) {
	return s.repo.FindAll()
}

func (s *categoryService) GetByID(id uint) (*model.Category, error) {
	return s.repo.FindByID(id)
}

func (s *categoryService) Create(req model.CreateCategoryRequest) (*model.Category, error) {
	exists, err := s.repo.ExistsByName(req.Name, nil)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, errors.New("category name already exists")
	}

	category := &model.Category{
		Name:  req.Name,
		Color: req.Color,
	}
	if err := s.repo.Create(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (s *categoryService) Update(id uint, req model.UpdateCategoryRequest) (*model.Category, error) {
	category, err := s.repo.FindByID(id)
	if err != nil {
		return nil, errors.New("category not found")
	}

	if req.Name != "" {
		exists, err := s.repo.ExistsByName(req.Name, &id)
		if err != nil {
			return nil, err
		}
		if exists {
			return nil, errors.New("category name already exists")
		}
		category.Name = req.Name
	}
	if req.Color != "" {
		category.Color = req.Color
	}

	if err := s.repo.Update(category); err != nil {
		return nil, err
	}
	return category, nil
}

func (s *categoryService) Delete(id uint) error {
	if _, err := s.repo.FindByID(id); err != nil {
		return errors.New("category not found")
	}
	return s.repo.Delete(id)
}
