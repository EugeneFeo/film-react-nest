import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should format a message as JSON', () => {
    const result = logger.formatMessage('log', 'Test message');

    expect(JSON.parse(result)).toEqual({
      level: 'log',
      message: 'Test message',
      optionalParams: [],
    });
  });

  it('should format a message with optional parameters', () => {
    const result = logger.formatMessage(
      'log',
      'Test message',
      'TestContext',
      123,
    );

    expect(JSON.parse(result)).toEqual({
      level: 'log',
      message: 'Test message',
      optionalParams: ['TestContext', 123],
    });
  });

  it('should format an object message', () => {
    const message = { id: 1, title: 'Film' };
    const result = logger.formatMessage('log', message);

    expect(JSON.parse(result)).toEqual({
      level: 'log',
      message,
      optionalParams: [],
    });
  });

  it.each([
    ['log', 'log'],
    ['error', 'error'],
    ['warn', 'warn'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const)('should output a %s message', (level, consoleMethod) => {
    const spy = jest
      .spyOn(console, consoleMethod)
      .mockImplementation(() => undefined);

    logger[level]('Test message', 'TestContext');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      JSON.stringify({
        level,
        message: 'Test message',
        optionalParams: ['TestContext'],
      }),
    );
  });
});
