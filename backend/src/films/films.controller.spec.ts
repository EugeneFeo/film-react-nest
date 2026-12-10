import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;

  const filmsService = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        {
          provide: FilmsService,
          useValue: filmsService,
        },
      ],
    }).compile();

    controller = module.get<FilmsController>(FilmsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return a list of films', async () => {
      const result = {
        total: 1,
        items: [
          {
            id: 'film-1',
            rating: 8.5,
            director: 'Test director',
            tags: ['Drama'],
            title: 'Test film',
            about: 'About the film',
            description: 'Film description',
            image: '/image.jpg',
            cover: '/cover.jpg',
          },
        ],
      };

      filmsService.findAll.mockResolvedValue(result);

      expect(await controller.findAll()).toEqual(result);
      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
      expect(filmsService.findAll).toHaveBeenCalledWith();
    });

    it('should return an empty list when there are no films', async () => {
      const result = {
        total: 0,
        items: [],
      };

      filmsService.findAll.mockResolvedValue(result);

      expect(await controller.findAll()).toEqual(result);
      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findSchedule', () => {
    it('should return the schedule for a film', async () => {
      const filmId = 'film-1';

      const result = {
        total: 1,
        items: [
          {
            id: 'session-1',
            daytime: '2026-12-10T18:00:00',
            hall: 1,
            rows: 5,
            seats: 10,
            price: 350,
            taken: [],
          },
        ],
      };

      filmsService.findSchedule.mockResolvedValue(result);

      expect(await controller.findSchedule(filmId)).toEqual(result);
      expect(filmsService.findSchedule).toHaveBeenCalledTimes(1);
      expect(filmsService.findSchedule).toHaveBeenCalledWith(filmId);
    });

    it('should return an empty schedule', async () => {
      const filmId = 'film-1';
      const result = {
        total: 0,
        items: [],
      };

      filmsService.findSchedule.mockResolvedValue(result);

      expect(await controller.findSchedule(filmId)).toEqual(result);
      expect(filmsService.findSchedule).toHaveBeenCalledWith(filmId);
    });

    it('should propagate NotFoundException when a film does not exist', async () => {
      const filmId = 'unknown-film';

      filmsService.findSchedule.mockRejectedValue(
        new NotFoundException('Фильм не найден'),
      );

      await expect(controller.findSchedule(filmId)).rejects.toThrow(
        NotFoundException,
      );

      expect(filmsService.findSchedule).toHaveBeenCalledWith(filmId);
    });
  });
});
