import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should format a message as TSKV', () => {
    const result = logger.formatMessage('log', 'Test message');

    expect(result).toBe('level=log\tmessage=Test message\toptionalParams=[]');
  });

  it('should format a message with optional parameters', () => {
    const result = logger.formatMessage(
      'log',
      'Test message',
      'TestContext',
      123,
    );

    expect(result).toBe(
      'level=log\tmessage=Test message\toptionalParams=["TestContext",123]',
    );
  });

  it('should format an object message', () => {
    const result = logger.formatMessage('log', {
      id: 1,
      title: 'Film',
    });

    expect(result).toBe(
      'level=log\tmessage={"id":1,"title":"Film"}\toptionalParams=[]',
    );
  });

  it('should escape special characters', () => {
    const result = logger.formatMessage('log', 'a\tb\nc\rd\\e\0f');

    expect(result).toBe(
      'level=log\tmessage=a\\tb\\nc\\rd\\\\e\\0f\toptionalParams=[]',
    );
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
      `level=${level}\tmessage=Test message\toptionalParams=["TestContext"]`,
    );
  });
});
