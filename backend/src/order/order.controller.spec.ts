import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { OrderDto, OrderResponseDto } from './dto/order.dto';

describe('OrderController', () => {
  let controller: OrderController;

  const orderService = {
    create: jest.fn(),
  };

  const order: OrderDto = {
    email: 'test@example.com',
    phone: '+1234567890',
    tickets: [
      {
        film: 'film-1',
        session: 'session-1',
        daytime: '2026-12-10T18:00:00',
        row: 1,
        seat: 2,
        price: 350,
      },
    ],
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: orderService,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create an order', async () => {
      const result: OrderResponseDto = {
        total: 1,
        items: [
          {
            ...order.tickets[0],
            id: 'ticket-1',
          },
        ],
      };

      orderService.create.mockResolvedValue(result);

      expect(await controller.create(order)).toEqual(result);
      expect(orderService.create).toHaveBeenCalledTimes(1);
      expect(orderService.create).toHaveBeenCalledWith(order);
    });

    it('should create an order with multiple tickets', async () => {
      const multipleOrder: OrderDto = {
        ...order,
        tickets: [
          order.tickets[0],
          {
            ...order.tickets[0],
            seat: 3,
          },
        ],
      };

      const result: OrderResponseDto = {
        total: 2,
        items: multipleOrder.tickets.map((ticket, index) => ({
          ...ticket,
          id: `ticket-${index + 1}`,
        })),
      };

      orderService.create.mockResolvedValue(result);

      expect(await controller.create(multipleOrder)).toEqual(result);
      expect(orderService.create).toHaveBeenCalledWith(multipleOrder);
      expect(orderService.create).toHaveBeenCalledTimes(1);
    });

    it('should propagate an error when there are no tickets', async () => {
      const emptyOrder: OrderDto = {
        ...order,
        tickets: [],
      };

      const error = new BadRequestException({
        error: 'Нет билетов',
      });

      orderService.create.mockRejectedValue(error);

      await expect(controller.create(emptyOrder)).rejects.toBe(error);
      expect(orderService.create).toHaveBeenCalledWith(emptyOrder);
    });

    it('should propagate an error for an invalid seat', async () => {
      const invalidOrder: OrderDto = {
        ...order,
        tickets: [
          {
            ...order.tickets[0],
            seat: 0,
          },
        ],
      };

      const error = new BadRequestException({
        error: 'Некорректное место',
      });

      orderService.create.mockRejectedValue(error);

      await expect(controller.create(invalidOrder)).rejects.toBe(error);
      expect(orderService.create).toHaveBeenCalledWith(invalidOrder);
    });

    it('should propagate an error when a seat is already taken', async () => {
      const error = new BadRequestException({
        error: 'Место уже занято',
      });

      orderService.create.mockRejectedValue(error);

      await expect(controller.create(order)).rejects.toBe(error);
      expect(orderService.create).toHaveBeenCalledWith(order);
    });
  });
});
