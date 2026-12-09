import { Film } from './film.entity';

export abstract class FilmsRepository {
  abstract findAll(): Promise<Film[]>;

  abstract findById(id: string): Promise<Film | null>;

  abstract bookSeat(
    filmId: string,
    sessionId: string,
    place: string,
  ): Promise<boolean>;

  abstract releaseSeat(
    filmId: string,
    sessionId: string,
    place: string,
  ): Promise<void>;
}
