import chalk from "chalk";

// Called per log line: a Date created once at import would stamp every line
// with the server's start time.
const timestamp = () => new Date().toString();

export const Info = (message: string) => {
    process.stdout.write(
      `${chalk.blueBright.underline(`Info[${timestamp()}]`)}: ${chalk.whiteBright(message)}\n`,
    );
  },
  Warning = (message: string) => {
    process.stdout.write(
      `${chalk.yellowBright.underline(`Warning[${timestamp()}]`)}: ${chalk.whiteBright(message)}\n`,
    );
  },
  ErrorMsg = (error: Error) => {
    process.stdout.write(
      `${chalk.redBright.underline(`Error[${timestamp()}]`)}: ${error.message}\n`,
    );
  };
