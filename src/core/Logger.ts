import * as vscode from 'vscode'

enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private level: LogLevel = LogLevel.INFO
  private outputChannel: vscode.OutputChannel | null = null
  private readonly prefix: string = '[DevPulse]'

  initOutputChannel(): void {
    this.outputChannel = vscode.window.createOutputChannel('DevPulse')
  }

  private get timestamp(): string {
    return new Date().toISOString()
  }

  setLevel(level: LogLevel): void {
    this.level = level
  }

  private write(level: string, message: string, ...args: unknown[]): void {
    const line = `${this.timestamp} ${this.prefix} [${level}] ${message} ${args.length ? args.map(a => JSON.stringify(a)).join(' ') : ''}`.trim()
    console.log(line)
    this.outputChannel?.appendLine(line)
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.DEBUG) this.write('DEBUG', message, ...args)
  }

  info(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.INFO) this.write('INFO', message, ...args)
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.WARN) this.write('WARN', message, ...args)
  }

  error(message: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.ERROR) this.write('ERROR', message, ...args)
  }

  show(): void {
    this.outputChannel?.show()
  }
}

export const logger = new Logger()
export { LogLevel }