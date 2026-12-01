import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './film.entity';
import { Schedule } from './schedule.entity';
import { FilmsRepository } from './films.repository';

@Injectable()
export class AppRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film)
    private readonly filmRepository: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly scheduleRepository: Repository<Schedule>,
  ) {}

  async findAll(): Promise<Film[]> {
    return this.filmRepository.find();
  }

  async findById(id: string): Promise<Film | null> {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return null;
    }

    return this.filmRepository.findOne({
      where: { id },
      relations: { schedule: true },
    });
  }

  async bookSeat(
    filmId: string,
    sessionId: string,
    place: string,
  ): Promise<boolean> {
    return this.scheduleRepository.manager.transaction(async (manager) => {
      const session = await manager.findOne(Schedule, {
        where: {
          id: sessionId,
          film: { id: filmId },
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session || session.taken.includes(place)) {
        return false;
      }

      session.taken.push(place);
      await manager.save(Schedule, session);

      return true;
    });
  }

  async releaseSeat(
    filmId: string,
    sessionId: string,
    place: string,
  ): Promise<void> {
    await this.scheduleRepository.manager.transaction(async (manager) => {
      const session = await manager.findOne(Schedule, {
        where: {
          id: sessionId,
          film: { id: filmId },
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (session) {
        session.taken = session.taken.filter((item) => item !== place);
        await manager.save(Schedule, session);
      }
    });
  }
}
