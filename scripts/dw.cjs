#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/commander/lib/error.js
var require_error = __commonJS({
  "node_modules/commander/lib/error.js"(exports2) {
    var CommanderError2 = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode;
        this.nestedError = void 0;
      }
    };
    var InvalidArgumentError2 = class extends CommanderError2 {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
    exports2.CommanderError = CommanderError2;
    exports2.InvalidArgumentError = InvalidArgumentError2;
  }
});

// node_modules/commander/lib/argument.js
var require_argument = __commonJS({
  "node_modules/commander/lib/argument.js"(exports2) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Argument2 = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.length > 3 && this._name.slice(-3) === "...") {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
    function humanReadableArgName(arg) {
      const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
      return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
    }
    exports2.Argument = Argument2;
    exports2.humanReadableArgName = humanReadableArgName;
  }
});

// node_modules/commander/lib/help.js
var require_help = __commonJS({
  "node_modules/commander/lib/help.js"(exports2) {
    var { humanReadableArgName } = require_argument();
    var Help2 = class {
      constructor() {
        this.helpWidth = void 0;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b) => {
            return a.name().localeCompare(b.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(max, helper.subcommandTerm(command).length);
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(max, helper.optionTerm(option).length);
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(max, helper.argumentTerm(argument).length);
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          return `${option.description} (${extraInfo.join(", ")})`;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescripton = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescripton}`;
          }
          return extraDescripton;
        }
        return argument.description;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth || 80;
        const itemIndentWidth = 2;
        const itemSeparatorWidth = 2;
        function formatItem(term, description) {
          if (description) {
            const fullText = `${term.padEnd(termWidth + itemSeparatorWidth)}${description}`;
            return helper.wrap(
              fullText,
              helpWidth - itemIndentWidth,
              termWidth + itemSeparatorWidth
            );
          }
          return term;
        }
        function formatList(textArray) {
          return textArray.join("\n").replace(/^/gm, " ".repeat(itemIndentWidth));
        }
        let output = [`Usage: ${helper.commandUsage(cmd)}`, ""];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.wrap(commandDescription, helpWidth, 0),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return formatItem(
            helper.argumentTerm(argument),
            helper.argumentDescription(argument)
          );
        });
        if (argumentList.length > 0) {
          output = output.concat(["Arguments:", formatList(argumentList), ""]);
        }
        const optionList = helper.visibleOptions(cmd).map((option) => {
          return formatItem(
            helper.optionTerm(option),
            helper.optionDescription(option)
          );
        });
        if (optionList.length > 0) {
          output = output.concat(["Options:", formatList(optionList), ""]);
        }
        if (this.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return formatItem(
              helper.optionTerm(option),
              helper.optionDescription(option)
            );
          });
          if (globalOptionList.length > 0) {
            output = output.concat([
              "Global Options:",
              formatList(globalOptionList),
              ""
            ]);
          }
        }
        const commandList = helper.visibleCommands(cmd).map((cmd2) => {
          return formatItem(
            helper.subcommandTerm(cmd2),
            helper.subcommandDescription(cmd2)
          );
        });
        if (commandList.length > 0) {
          output = output.concat(["Commands:", formatList(commandList), ""]);
        }
        return output.join("\n");
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Wrap the given string to width characters per line, with lines after the first indented.
       * Do not wrap if insufficient room for wrapping (minColumnWidth), or string is manually formatted.
       *
       * @param {string} str
       * @param {number} width
       * @param {number} indent
       * @param {number} [minColumnWidth=40]
       * @return {string}
       *
       */
      wrap(str, width, indent, minColumnWidth = 40) {
        const indents = " \\f\\t\\v\xA0\u1680\u2000-\u200A\u202F\u205F\u3000\uFEFF";
        const manualIndent = new RegExp(`[\\n][${indents}]+`);
        if (str.match(manualIndent)) return str;
        const columnWidth = width - indent;
        if (columnWidth < minColumnWidth) return str;
        const leadingStr = str.slice(0, indent);
        const columnText = str.slice(indent).replace("\r\n", "\n");
        const indentString = " ".repeat(indent);
        const zeroWidthSpace = "\u200B";
        const breaks = `\\s${zeroWidthSpace}`;
        const regex = new RegExp(
          `
|.{1,${columnWidth - 1}}([${breaks}]|$)|[^${breaks}]+?([${breaks}]|$)`,
          "g"
        );
        const lines = columnText.match(regex) || [];
        return leadingStr + lines.map((line, i) => {
          if (line === "\n") return "";
          return (i > 0 ? indentString : "") + line.trimEnd();
        }).join("\n");
      }
    };
    exports2.Help = Help2;
  }
});

// node_modules/commander/lib/option.js
var require_option = __commonJS({
  "node_modules/commander/lib/option.js"(exports2) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Option2 = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = /\w\.\.\.[>\]]$/.test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names) {
        this.conflictsWith = this.conflictsWith.concat(names);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as a object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        return camelcase(this.name().replace(/^no-/, ""));
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    var DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value);
      }
    };
    function camelcase(str) {
      return str.split("-").reduce((str2, word) => {
        return str2 + word[0].toUpperCase() + word.slice(1);
      });
    }
    function splitOptionFlags(flags) {
      let shortFlag;
      let longFlag;
      const flagParts = flags.split(/[ |,]+/);
      if (flagParts.length > 1 && !/^[[<]/.test(flagParts[1]))
        shortFlag = flagParts.shift();
      longFlag = flagParts.shift();
      if (!shortFlag && /^-[^-]$/.test(longFlag)) {
        shortFlag = longFlag;
        longFlag = void 0;
      }
      return { shortFlag, longFlag };
    }
    exports2.Option = Option2;
    exports2.DualOptions = DualOptions;
  }
});

// node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS({
  "node_modules/commander/lib/suggestSimilar.js"(exports2) {
    var maxDistance = 3;
    function editDistance(a, b) {
      if (Math.abs(a.length - b.length) > maxDistance)
        return Math.max(a.length, b.length);
      const d = [];
      for (let i = 0; i <= a.length; i++) {
        d[i] = [i];
      }
      for (let j = 0; j <= b.length; j++) {
        d[0][j] = j;
      }
      for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
          let cost = 1;
          if (a[i - 1] === b[j - 1]) {
            cost = 0;
          } else {
            cost = 1;
          }
          d[i][j] = Math.min(
            d[i - 1][j] + 1,
            // deletion
            d[i][j - 1] + 1,
            // insertion
            d[i - 1][j - 1] + cost
            // substitution
          );
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
          }
        }
      }
      return d[a.length][b.length];
    }
    function suggestSimilar(word, candidates) {
      if (!candidates || candidates.length === 0) return "";
      candidates = Array.from(new Set(candidates));
      const searchingOptions = word.startsWith("--");
      if (searchingOptions) {
        word = word.slice(2);
        candidates = candidates.map((candidate) => candidate.slice(2));
      }
      let similar = [];
      let bestDistance = maxDistance;
      const minSimilarity = 0.4;
      candidates.forEach((candidate) => {
        if (candidate.length <= 1) return;
        const distance = editDistance(word, candidate);
        const length = Math.max(word.length, candidate.length);
        const similarity = (length - distance) / length;
        if (similarity > minSimilarity) {
          if (distance < bestDistance) {
            bestDistance = distance;
            similar = [candidate];
          } else if (distance === bestDistance) {
            similar.push(candidate);
          }
        }
      });
      similar.sort((a, b) => a.localeCompare(b));
      if (searchingOptions) {
        similar = similar.map((candidate) => `--${candidate}`);
      }
      if (similar.length > 1) {
        return `
(Did you mean one of ${similar.join(", ")}?)`;
      }
      if (similar.length === 1) {
        return `
(Did you mean ${similar[0]}?)`;
      }
      return "";
    }
    exports2.suggestSimilar = suggestSimilar;
  }
});

// node_modules/commander/lib/command.js
var require_command = __commonJS({
  "node_modules/commander/lib/command.js"(exports2) {
    var EventEmitter = require("node:events").EventEmitter;
    var childProcess = require("node:child_process");
    var path7 = require("node:path");
    var fs10 = require("node:fs");
    var process2 = require("node:process");
    var { Argument: Argument2, humanReadableArgName } = require_argument();
    var { CommanderError: CommanderError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2, DualOptions } = require_option();
    var { suggestSimilar } = require_suggestSimilar();
    var Command2 = class _Command extends EventEmitter {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = true;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._outputConfiguration = {
          writeOut: (str) => process2.stdout.write(str),
          writeErr: (str) => process2.stderr.write(str),
          getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : void 0,
          getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : void 0,
          outputError: (str, write) => write(str)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help2(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // functions to change where being written, stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // matching functions to specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // functions based on what is being written out
       *     outputError(str, write) // used for displaying errors, and not used for displaying help
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        Object.assign(this._outputConfiguration, configuration);
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument2(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [fn] - custom argument processing function
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, fn, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof fn === "function") {
          argument.default(defaultValue).argParser(fn);
        } else {
          argument.default(fn);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names) {
        names.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument && previousArgument.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          return this;
        }
        enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError2(exitCode, code, message));
        }
        process2.exit(exitCode);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option2(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target, value, previous, invalidArgumentMessage) {
        try {
          return target.parseArg(value, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.negate) {
          const positiveLongFlag = option.long.replace(/^--no-/, "--");
          if (!this._findOption(positiveLongFlag)) {
            this.setOptionValueWithSource(
              name,
              option.defaultValue === void 0 ? true : option.defaultValue,
              "default"
            );
          }
        } else if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._concatValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option2) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('-p, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value) {
        return this.setOptionValueWithSource(key, value, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value;
        } else {
          this._optionValues[key] = value;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (cmd.getOptionValueSource(key) !== void 0) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (process2.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = process2.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = process2.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (process2.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        let launchWithNode = false;
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName) {
          const localBin = path7.resolve(baseDir, baseName);
          if (fs10.existsSync(localBin)) return localBin;
          if (sourceExt.includes(path7.extname(baseName))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => fs10.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = fs10.realpathSync(this._scriptPath);
          } catch (err) {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = path7.resolve(
            path7.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = path7.basename(
              this._scriptPath,
              path7.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        launchWithNode = sourceExt.includes(path7.extname(executableFile));
        let proc;
        if (process2.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(process2.execArgv).concat(args);
            proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
          } else {
            proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            process2.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            process2.exit(code);
          } else {
            exitCallback(
              new CommanderError2(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
            const executableMissing = `'${executableFile}' does not exist
 - if '${subcommand._name}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
            throw new Error(executableMissing);
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            process2.exit(1);
          } else {
            const wrappedError = new CommanderError2(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i) => {
          if (arg.required && this.args[i] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value, previous) => {
          let parsedValue = value;
          if (value !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value = this.args.slice(index);
              if (declaredArg.parseArg) {
                value = value.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value === void 0) {
              value = [];
            }
          } else if (index < this.args.length) {
            value = this.args[index];
            if (declaredArg.parseArg) {
              value = myParseArg(declaredArg, value, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise && promise.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent && this.parent.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} argv
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(argv) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        const args = argv.slice();
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        let activeVariadicOption = null;
        while (args.length) {
          const arg = args.shift();
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args);
            break;
          }
          if (activeVariadicOption && !maybeOption(arg)) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value = args.shift();
                if (value === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value);
              } else if (option.optional) {
                let value = null;
                if (args.length > 0 && !maybeOption(args[0])) {
                  value = args.shift();
                }
                this.emit(`option:${option.name()}`, value);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                args.unshift(`-${arg.slice(2)}`);
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (maybeOption(arg)) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg);
              if (args.length > 0) operands.push(...args);
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg);
            if (args.length > 0) dest.push(...args);
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i = 0; i < len; i++) {
            const key = this.options[i].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in process2.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target) => target.negate && optionKey === target.attributeName()
          );
          const positiveOption = this.options.find(
            (target) => !target.negate && optionKey === target.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str, flags, description) {
        if (str === void 0) return this._version;
        this._version = str;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str}
`);
          this._exit(0, "commander.version", str);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str, argsDescription) {
        if (str === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str) {
        if (str === void 0) return this._summary;
        this._summary = str;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str) {
        if (str === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str) {
        if (str === void 0) return this._name;
        this._name = str;
        return this;
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or require.main.filename, or __filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(require.main.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = path7.basename(filename, path7.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(__dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path8) {
        if (path8 === void 0) return this._executableDir;
        this._executableDir = path8;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        if (helper.helpWidth === void 0) {
          helper.helpWidth = contextOptions && contextOptions.error ? this._outputConfiguration.getErrHelpWidth() : this._outputConfiguration.getOutHelpWidth();
        }
        return helper.formatHelp(this, helper);
      }
      /**
       * @private
       */
      _getHelpContext(contextOptions) {
        contextOptions = contextOptions || {};
        const context = { error: !!contextOptions.error };
        let write;
        if (context.error) {
          write = (arg) => this._outputConfiguration.writeErr(arg);
        } else {
          write = (arg) => this._outputConfiguration.writeOut(arg);
        }
        context.write = contextOptions.write || write;
        context.command = this;
        return context;
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const context = this._getHelpContext(contextOptions);
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", context));
        this.emit("beforeHelp", context);
        let helpInformation = this.helpInformation(context);
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        context.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", context);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", context)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help' 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            this._helpOption = this._helpOption ?? void 0;
          } else {
            this._helpOption = null;
          }
          return this;
        }
        flags = flags ?? "-h, --help";
        description = description ?? "display help for command";
        this._helpOption = this.createOption(flags, description);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode = process2.exitCode || 0;
        if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode = 1;
        }
        this._exit(exitCode, "commander.help", "(outputHelp)");
      }
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position, text) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position}Help`;
        this.on(helpEvent, (context) => {
          let helpStr;
          if (typeof text === "function") {
            helpStr = text({ error: context.error, command: context.command });
          } else {
            helpStr = text;
          }
          if (helpStr) {
            context.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
    function incrementNodeInspectorPort(args) {
      return args.map((arg) => {
        if (!arg.startsWith("--inspect")) {
          return arg;
        }
        let debugOption;
        let debugHost = "127.0.0.1";
        let debugPort = "9229";
        let match;
        if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
          debugOption = match[1];
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
          debugOption = match[1];
          if (/^\d+$/.test(match[3])) {
            debugPort = match[3];
          } else {
            debugHost = match[3];
          }
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
          debugOption = match[1];
          debugHost = match[3];
          debugPort = match[4];
        }
        if (debugOption && debugPort !== "0") {
          return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
        }
        return arg;
      });
    }
    exports2.Command = Command2;
  }
});

// node_modules/commander/index.js
var require_commander = __commonJS({
  "node_modules/commander/index.js"(exports2) {
    var { Argument: Argument2 } = require_argument();
    var { Command: Command2 } = require_command();
    var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2 } = require_option();
    exports2.program = new Command2();
    exports2.createCommand = (name) => new Command2(name);
    exports2.createOption = (flags, description) => new Option2(flags, description);
    exports2.createArgument = (name, description) => new Argument2(name, description);
    exports2.Command = Command2;
    exports2.Option = Option2;
    exports2.Argument = Argument2;
    exports2.Help = Help2;
    exports2.CommanderError = CommanderError2;
    exports2.InvalidArgumentError = InvalidArgumentError2;
    exports2.InvalidOptionArgumentError = InvalidArgumentError2;
  }
});

// package.json
var require_package = __commonJS({
  "package.json"(exports2, module2) {
    module2.exports = {
      name: "@byted/dynamic-workflow",
      version: "2.2.0",
      description: "Dynamic workflow engine driven by typed Mermaid flowcharts",
      main: "dist/index.js",
      types: "dist/index.d.ts",
      bin: {
        "dynamic-workflow": "./bin/dynamic-workflow.js"
      },
      scripts: {
        build: "tsc",
        bundle: "esbuild src/cli.ts --bundle --platform=node --target=node18 --outfile=dw.js --format=cjs",
        dev: "ts-node src/cli.ts",
        prepublishOnly: "npm run build"
      },
      files: [
        "dist",
        "bin"
      ],
      dependencies: {
        commander: "^12.0.0"
      },
      devDependencies: {
        "@types/node": "^20.0.0",
        esbuild: "^0.28.2",
        "ts-node": "^10.9.0",
        typescript: "^5.4.0"
      },
      engines: {
        node: ">=18.0.0"
      },
      publishConfig: {
        registry: "http://bnpm.byted.org"
      },
      keywords: [
        "workflow",
        "mermaid",
        "agent",
        "orchestration"
      ],
      license: "MIT",
      allowScripts: {
        "esbuild@0.28.2": true
      }
    };
  }
});

// node_modules/commander/esm.mjs
var import_index = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  // deprecated old name
  Command,
  Argument,
  Option,
  Help
} = import_index.default;

// src/commands/create.ts
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
function runCreate(description, opts) {
  const prompt = buildAuthoringPrompt(description);
  if (opts.out) {
    const abs = path.resolve(opts.out);
    fs.writeFileSync(abs, prompt, "utf-8");
    if (opts.json) {
      console.log(JSON.stringify({ ok: true, out: abs, prompt }, null, 2));
    } else {
      console.log(`Authoring prompt written to: ${abs}`);
      console.log("\n" + prompt);
    }
  } else {
    if (opts.json) {
      console.log(JSON.stringify({ ok: true, prompt }, null, 2));
    } else {
      console.log(prompt);
    }
  }
}
function buildAuthoringPrompt(description) {
  return `# Workflow Authoring Prompt

You are authoring a **Dynamic Workflow** definition \u2014 a single Markdown file containing a typed Mermaid flowchart and per-node prompt sections. The engine that executes this file is CLI-driven; the file is the single source of truth for task decomposition, order, gates, and recovery.

## Original request (preserve verbatim)

> ${description}

## Authoring requirements

Produce ONE \`.md\` file with exactly this structure:

1. An optional \`# Title\` heading.
2. A required \`## Task scope\` section (custom prose, never a Mermaid node) containing:
   - \`originalRequest\` verbatim (the request quoted above)
   - \`subject\` \u2014 the concrete thing being worked on
   - \`targetRoot\` \u2014 absolute path to the target repository/document; entry files
   - \`mode\` \u2014 analysis or authorized implementation
   - \`allowedRepositoryWrites\` \u2014 explicit scope of allowed writes
   - \`authorizedExternalActions\` \u2014 external actions permitted, if any
   - \`provenance\` \u2014 for each fact: explicit user instruction, applicable local rule, or agent inference
   - Exactly one \`workflowId: wf_<hash>\` line (leave it out; the first \`doctor\` call will generate and write it back)
3. ONE Mermaid flowchart block:
   \`\`\`mermaid
   flowchart TD
   \`\`\`
   - Every node declares its type with \`:::TYPE\` \u2014 one of \`start\`, \`exec\`, \`judge\`, \`human\`, \`end\`.
   - \`start\` has exactly one unlabeled outgoing edge; \`end\` has none.
   - \`exec\` allows at most one outgoing edge. Split choices into a separate \`judge\` or \`human\` node with at least two unique nonempty branch labels.
   - \`judge\` nodes use \`NODE{"description"}:::judge\` (diamond shape).
   - \`human\` only for genuinely unresolved user decisions \u2014 never routine approvals.
   - Use \`subgraph ID["title"] \u2026 end\` to group stages; declare nodes inside groups first, then ALL edges after the groups, one edge per line.
   - UPPER_SNAKE_CASE node IDs. Model repair loops explicitly (e.g. \`CHECK -- repair --> FIX\` then \`FIX --> CHECK\`), with a declared failure trigger, fresh defect evidence per iteration, and a finite retry budget.
4. For every \`exec\` and \`judge\` node, a \`## NodeId\` section with its prompt. Every prompt MUST, before its task details:
   - repeat the \`originalRequest\`
   - the resolved subject, absolute target root and entry files
   - mode, write/external permissions, authorized artifact target
   - the node's task details and acceptance focus
   - The FIRST prompt must stand alone \u2014 initial run context contains only \`flowVersion\`, so it must not depend on unresolved \`{{variables}}\`. Later prompts may interpolate \`{{variable}}\` from accepted handoff context.
5. For every \`judge\` node, \`### BranchLabel\` subsections matching the edge labels exactly, with objective criteria for each branch.
6. Plan at least one genuine file-backed output artifact for every exec node within authorized permissions. Dialogue-only delivery is insufficient.
7. A flow with loop-backs should declare an optional \`## Budget\` section with \`max_total_visits: 300\` and \`max_node_visits: 25\` (these are also the defaults; \`0\` disables a limit). Budget pauses preserve visits and receipts; they do not imply completion.
8. For execution nodes with concrete requirements, declare \`### Acceptance\` as \`- [id] observable criterion\` items. Passing submissions must cover every item using \`submit --coverage '[{"id":"id","evidence":"observed result or artifact reference"}]'\`. Evidence must establish the requested behavior, not merely that a field or source string exists.
9. Optional \`### Checks\` items use \`- [id] description :: verify: {"check":"test","args":["-f","/absolute/artifact"]}\`. Commands run through the verification allowlist with argv and no shell, at submission and advancement, relative to the CLI working directory. Use absolute artifact paths. Project tests run in the authorized worker environment and their logs are evidence. \`### Steps\`, inline \`:: test:\`, shell \`:: run:\`, and \`update\` are unsupported; do not author them. Plain prose/checklists may use other headings such as \`### Work items\`.

## Node types

| Type | Declaration | Behavior |
|------|-------------|----------|
| \`start\` | \`START["Start"]:::start\` | Start marker; auto-advances |
| \`exec\` | \`READ["Read implementation"]:::exec\` | Pauses, outputs work prompt; requires handoff + independent acceptance |
| \`judge\` | \`CHECK{"Check evidence"}:::judge\` | Sub-agent adjudicates; apply exact branch + reason; rejection edge on failure; user escalation after two retries |
| \`human\` | \`INPUT["Supply missing info"]:::human\` | Asks the actual user to choose a declared branch |
| \`end\` | \`DONE["End"]:::end\` | End marker |

## Design guidelines

- Derive a coverage checklist from the request and actual code facts; stay within scope, not an unbounded node count.
- For each subgraph: inputs, outputs, dependencies, acceptance, exits, repair routes.
- Split independent checks into explicit exec nodes \u2014 errors, missing results, restart recovery, negative-evidence checks.
- Use \`judge\` for objective checks with exact branch criteria; route repair to the relevant exec, not the whole workflow.
- Bounded loops: specific accuracy gap, declared failure trigger, fresh evidence each iteration, independent revalidation, measurable progress signal, finite budget, escalation when exhausted.

## After authoring

Validate the file with \`doctor <file.md>\` and fix all errors before use. Run \`status <file.md> --json\` and present \`display.markdown\` verbatim before execution; the program generates all status colors, emojis, and the legend. \`view <file.md>\` generates the corresponding HTML preview. After each \`run\` or successful \`submit\`, present its updated \`display.markdown\` verbatim; do not infer or rewrite status. Once the user has requested execution, show the preview and begin automatically without routine confirmation. Authoring-only requests stop before \`run\`.

Now author the workflow.md for the request above.`;
}

// src/commands/doctor.ts
var fs5 = __toESM(require("fs"));
var path3 = __toESM(require("path"));

// src/parser/workflow.ts
var fs3 = __toESM(require("fs"));

// src/parser/mermaid.ts
var NODE_TYPES = ["start", "exec", "exec-parallel", "judge", "human", "end"];
function extractNodeType(raw) {
  const m = raw.match(/:::([\w-]+)/);
  if (!m) return void 0;
  const t = m[1].toLowerCase();
  if (NODE_TYPES.includes(t)) return t;
  return void 0;
}
function extractLabel(raw) {
  const m = raw.match(/["\[{(]+["']?([^"'\]})]+)["']?[\]})]+/);
  return m ? m[1].trim() : raw.trim();
}
function parseMermaid(text) {
  const nodes = /* @__PURE__ */ new Map();
  const edges = [];
  const lines = text.split("\n").map((l) => l.replace(/%%.*$/, "").trim()).filter(Boolean);
  for (const line of lines) {
    if (/^subgraph\b/i.test(line) || line === "end") continue;
    if (/^(flowchart|graph)\s+/i.test(line)) continue;
    if (/-->/.test(line)) {
      parseEdgeLine(line, nodes, edges);
      continue;
    }
    const nodeMatch = line.match(/^([A-Z_][A-Z0-9_]*)\s*[\[{"(]/);
    if (nodeMatch) {
      parseNodeDeclaration(nodeMatch[1], line, nodes);
    }
  }
  return { nodes, edges };
}
function parseNodeDeclaration(id, raw, nodes) {
  if (nodes.has(id)) return;
  const type = extractNodeType(raw) ?? "exec";
  const labelMatch = raw.match(/[A-Z_][A-Z0-9_]*\s*(\[|{)(.*?)(\]|})/);
  let label2 = id;
  if (labelMatch) {
    label2 = labelMatch[2].replace(/^["']|["']$/g, "").trim() || id;
  } else {
    label2 = extractLabel(raw.replace(/^[A-Z_][A-Z0-9_]*/, "").trim()) || id;
  }
  const node = { id, type, label: label2 };
  if (type === "exec-parallel") {
    const countMatch = raw.match(/[A-Z_][A-Z0-9_]*\s*\[\s*"?(\d+)"?\s*,/) || raw.match(/×\s*(\d+)/);
    node.parallelCount = countMatch ? parseInt(countMatch[1], 10) : 2;
    if (node.parallelCount < 2) node.parallelCount = 2;
  }
  nodes.set(id, node);
}
var EDGE_LABELED_PIPE = /^([A-Z_][A-Z0-9_]*)\s*-->\s*\|([^|]*)\|\s*([A-Z_][A-Z0-9_]*)/;
var EDGE_LABELED_DASH = /^([A-Z_][A-Z0-9_]*)\s*--\s*([^-]+?)\s*-->\s*([A-Z_][A-Z0-9_]*)/;
var EDGE_PLAIN = /^([A-Z_][A-Z0-9_]*)\s*-->\s*([A-Z_][A-Z0-9_]*)/;
function parseEdgeLine(line, nodes, edges) {
  let m;
  const bare = stripInlineDeclarations(line, nodes);
  if (m = bare.match(EDGE_LABELED_PIPE)) {
    edges.push({ from: m[1], to: m[3], label: m[2].trim() });
  } else if (m = bare.match(EDGE_LABELED_DASH)) {
    edges.push({ from: m[1], to: m[3], label: m[2].trim() });
  } else if (m = bare.match(EDGE_PLAIN)) {
    edges.push({ from: m[1], to: m[2], label: "" });
  }
}
function stripInlineDeclarations(line, nodes) {
  return line.replace(
    /([A-Z_][A-Z0-9_]*)\s*([\[{("(]+[^\]})]+[\]})]+)(:::[\w-]+)?/g,
    (match, id) => {
      parseNodeDeclaration(id, match, nodes);
      return id;
    }
  );
}
function outgoingEdges(id, edges) {
  return edges.filter((e) => e.from === id);
}

// src/engine/budget.ts
var DEFAULT_BUDGET = { max_total_visits: 300, max_node_visits: 25 };
function parseBudget(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Budget must be an object");
  const record = value;
  const keys = Object.keys(record);
  if (keys.length !== 2 || keys.some((key) => !Object.prototype.hasOwnProperty.call(DEFAULT_BUDGET, key))) {
    throw new Error("Budget requires only max_total_visits and max_node_visits");
  }
  for (const key of keys) {
    if (!Number.isSafeInteger(record[key]) || record[key] < 0) {
      throw new Error(`Budget ${key} must be a nonnegative safe integer (0 disables the limit)`);
    }
  }
  return { max_total_visits: record.max_total_visits, max_node_visits: record.max_node_visits };
}
function effectiveBudget(wf, state) {
  return state.vmState.budgetOverrides ?? wf.budget ?? DEFAULT_BUDGET;
}

// src/engine/verify.ts
var fs2 = __toESM(require("fs"));
var import_child_process = require("child_process");

// src/types.ts
function isVerificationCommand(v) {
  return !("result" in v);
}

// src/engine/verify.ts
var ALLOWED_COMMANDS = /* @__PURE__ */ new Set([
  "grep",
  "cat",
  "wc",
  "ls",
  "test",
  "sha256sum",
  "md5sum",
  "head",
  "tail",
  "diff",
  "stat",
  "file",
  "echo",
  "true",
  "false"
]);
function isAllowedVerification(check) {
  return ALLOWED_COMMANDS.has(check);
}
function declaredChecks(node) {
  return runVerification((node.checks ?? []).map((item) => ({
    ...item.command,
    label: `[${item.id}] ${item.text}`
  }))).map((result) => ({ ...result, executedBy: "runtime" }));
}
function runVerification(checks) {
  return checks.map((check) => {
    if (!isVerificationCommand(check)) {
      return {
        command: { check: check.check, label: check.check },
        stdout: check.result,
        stderr: "",
        exitCode: 0,
        passed: true
      };
    }
    return execCommand(check);
  });
}
function execCommand(cmd) {
  const label2 = cmd.label ?? [cmd.check, ...cmd.args ?? []].join(" ").slice(0, 60);
  const exe = cmd.check;
  if (!ALLOWED_COMMANDS.has(exe)) {
    return {
      command: { ...cmd, label: label2 },
      stdout: "",
      stderr: "",
      exitCode: -1,
      passed: false,
      failReason: `Command "${exe}" is not in the allowed verification commands list`
    };
  }
  let result;
  try {
    result = (0, import_child_process.spawnSync)(cmd.check, cmd.args ?? [], {
      timeout: 1e4,
      maxBuffer: 1024 * 1024,
      encoding: "utf-8"
    });
  } catch (e) {
    return {
      command: { ...cmd, label: label2 },
      stdout: "",
      stderr: String(e),
      exitCode: -1,
      passed: false,
      failReason: `Spawn error: ${e}`
    };
  }
  const stdout = (result.stdout ?? "").trim();
  const stderr = (result.stderr ?? "").trim();
  const exitCode = result.status ?? -1;
  const expectedExit = cmd.expected_exit ?? 0;
  if (exitCode !== expectedExit) {
    return {
      command: { ...cmd, label: label2 },
      stdout,
      stderr,
      exitCode,
      passed: false,
      failReason: `Exit code ${exitCode} != expected ${expectedExit}${stderr ? "; stderr: " + stderr.slice(0, 200) : ""}`
    };
  }
  if (cmd.expected_pattern !== void 0) {
    const re = new RegExp(cmd.expected_pattern);
    if (!re.test(stdout)) {
      return {
        command: { ...cmd, label: label2 },
        stdout,
        stderr,
        exitCode,
        passed: false,
        failReason: `stdout ${JSON.stringify(stdout.slice(0, 100))} did not match pattern /${cmd.expected_pattern}/`
      };
    }
  }
  if (cmd.expected_min !== void 0) {
    const n = parseInt(stdout, 10);
    if (isNaN(n) || n < cmd.expected_min) {
      return {
        command: { ...cmd, label: label2 },
        stdout,
        stderr,
        exitCode,
        passed: false,
        failReason: `stdout value ${stdout} < expected_min ${cmd.expected_min}`
      };
    }
  }
  return { command: { ...cmd, label: label2 }, stdout, stderr, exitCode, passed: true };
}
function verifyRequiredText(required, artifacts) {
  if (!required?.length) return [];
  const contents = artifacts.map((file) => {
    try {
      const stat = fs2.statSync(file);
      if (stat.isFile() && stat.size <= 4 * 1024 * 1024) return fs2.readFileSync(file, "utf8");
    } catch {
      return void 0;
    }
  });
  return required.map((text) => {
    const passed = contents.some((content) => content?.includes(text));
    return {
      command: { check: "requiredText", label: `Artifact contains ${JSON.stringify(text)}` },
      stdout: "",
      stderr: "",
      exitCode: passed ? 0 : 1,
      passed,
      failReason: passed ? void 0 : "Required text is missing from the submitted text artifacts (up to 4 MiB each)"
    };
  });
}

// src/parser/workflow.ts
function extractMermaid(text) {
  const m = text.match(/```mermaid\s*\n([\s\S]*?)```/);
  return m ? m[1] : null;
}
function extractH2Sections(text) {
  return extractSections(text, 2);
}
function extractH3Sections(body) {
  return extractSections(body, 3);
}
function headings(text, level) {
  const result = [];
  let fence;
  let offset = 0;
  for (const line of text.split(/(?<=\n)/)) {
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !line.slice(marker[0].length).trim()) fence = void 0;
    } else if (!fence) {
      const match = line.match(new RegExp(`^#{${level}}[ \\t]+(.+?)\\s*$`));
      if (match) result.push({ name: match[1].trim(), start: offset, end: offset + line.length });
    }
    offset += line.length;
  }
  return result;
}
function extractSections(text, level) {
  const sections = /* @__PURE__ */ new Map();
  const entries = headings(text, level);
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (sections.has(entry.name)) throw new Error(`Duplicate heading: ${"#".repeat(level)} ${entry.name}`);
    sections.set(entry.name, text.slice(entry.end, entries[i + 1]?.start).trim());
  }
  return sections;
}
function parseItems(body, prefix) {
  const items = body.split("\n").map((s) => s.trim()).filter(Boolean).map((line, index) => {
    const match = line.match(/^-\s+(?:\[([A-Za-z][\w-]*)\]\s+)?(.+)$/);
    if (!match) throw new Error(`${prefix} items must be '- [optionalId] description'`);
    return { id: match[1] ?? `${prefix}${index + 1}`, text: match[2].trim() };
  });
  if (!items.length || new Set(items.map((item) => item.id)).size !== items.length) throw new Error(`${prefix} items must be nonempty with distinct IDs`);
  return items;
}
function parseWorkflowBudget(body) {
  if (body === void 0) return void 0;
  const values = {};
  for (const line of body.split("\n").map((s) => s.trim()).filter(Boolean)) {
    const match = line.match(/^(max_total_visits|max_node_visits):\s*(\d+)$/);
    if (!match || Object.prototype.hasOwnProperty.call(values, match[1])) throw new Error(`Invalid or duplicate Budget setting: ${line}`);
    values[match[1]] = Number(match[2]);
  }
  return parseBudget(values);
}
function parseDeclaredCheck(text) {
  const match = text.match(/^(.*?)\s+:: verify:\s*(\{.*\})$/);
  if (!match?.[1].trim()) throw new Error('Checks require description :: verify: {"check":"test","args":[...]} (shell run/test syntax is unsupported)');
  const command = JSON.parse(match[2]);
  const allowed = ["check", "args", "label", "expected_exit", "expected_min", "expected_pattern"];
  if (!command || typeof command !== "object" || Array.isArray(command) || Object.keys(command).some((key) => !allowed.includes(key)) || typeof command.check !== "string" || !command.check.trim() || command.args !== void 0 && (!Array.isArray(command.args) || command.args.some((arg) => typeof arg !== "string")) || command.label !== void 0 && typeof command.label !== "string" || command.expected_exit !== void 0 && !Number.isInteger(command.expected_exit) || command.expected_min !== void 0 && !Number.isFinite(command.expected_min) || command.expected_pattern !== void 0 && typeof command.expected_pattern !== "string") {
    throw new Error("Invalid Checks verification command");
  }
  if (command.expected_pattern !== void 0) new RegExp(command.expected_pattern);
  if (!isAllowedVerification(command.check)) throw new Error(`Checks executable ${command.check} is not in the allowed verification commands list`);
  return { text: match[1].trim(), command };
}
function extractWorkflowId(taskScope) {
  const m = taskScope.match(/workflowId:\s*(wf_[a-f0-9A-F-]+)/);
  return m ? m[1] : void 0;
}
function parseNodeFrontMatter(body) {
  const m = body.match(/^\s*<!--\s*([\s\S]*?)-->/);
  if (!m) return { meta: {}, rest: body };
  const raw = m[1];
  const meta = {};
  const knownKeys = /* @__PURE__ */ new Set(["thinking", "inputs", "outputs", "parallel", "requiredText", "slotResults"]);
  const seen = /* @__PURE__ */ new Set();
  for (const line of raw.split("\n").map((s) => s.trim()).filter(Boolean)) {
    const match = line.match(/^(\w+):\s*(.*)$/);
    if (!match || !knownKeys.has(match[1]) || seen.has(match[1])) throw new Error(`Unknown, duplicate or invalid node metadata: ${line}`);
    seen.add(match[1]);
    if (match[1] === "thinking" && !/^(low|medium|high)$/i.test(match[2])) throw new Error("Invalid thinking value");
    if (["inputs", "outputs"].includes(match[1]) && !/^\[[^\]]*\]$/.test(match[2])) throw new Error(`Invalid ${match[1]} list`);
    if (match[1] === "parallel" && (!/^\d+$/.test(match[2]) || !Number.isSafeInteger(Number(match[2])) || Number(match[2]) < 1)) throw new Error("parallel must be a positive safe integer");
  }
  const thinking = raw.match(/thinking:\s*(low|medium|high)/i);
  if (thinking) meta.thinking = thinking[1].toLowerCase();
  const inputs = raw.match(/inputs:\s*\[([^\]]*)\]/);
  if (inputs) meta.inputs = inputs[1].split(",").map((s) => s.trim()).filter(Boolean);
  const outputs = raw.match(/outputs:\s*\[([^\]]*)\]/);
  if (outputs) meta.outputs = outputs[1].split(",").map((s) => s.trim()).filter(Boolean);
  const parallel = raw.match(/parallel:\s*(\d+)/);
  if (parallel) meta.parallel = parseInt(parallel[1], 10);
  const requiredText = raw.match(/^\s*requiredText:[ \t]*(.*)$/m);
  if (requiredText) {
    const value = JSON.parse(requiredText[1]);
    if (!Array.isArray(value) || !value.length || value.some((s) => typeof s !== "string" || !s.trim())) {
      throw new Error("requiredText must be a nonempty JSON array of nonempty strings");
    }
    meta.requiredText = value;
  }
  const slotResults = raw.match(/^\s*slotResults:[ \t]*(.*)$/m);
  if (slotResults) {
    const key = slotResults[1].trim();
    if (!/^\w+$/.test(key) || ["__proto__", "constructor", "prototype"].includes(key)) {
      throw new Error("slotResults must be a context key");
    }
    meta.slotResults = key;
  }
  const rest = body.slice(m[0].length).trim();
  return { meta, rest };
}
function parseWorkflowText(fullText) {
  let title;
  const titleMatch = fullText.match(/^# (.+)$/m);
  if (titleMatch) title = titleMatch[1].trim();
  const mermaidText = extractMermaid(fullText);
  if (!mermaidText) throw new Error("No mermaid code block found in workflow file");
  const { nodes, edges } = parseMermaid(mermaidText);
  const h2Sections = extractH2Sections(fullText.replace(/```mermaid\s*\n[\s\S]*?```/, ""));
  const taskScope = h2Sections.get("Task scope");
  const workflowId = taskScope ? extractWorkflowId(taskScope) : void 0;
  const budget = parseWorkflowBudget(h2Sections.get("Budget"));
  const warnings = [...h2Sections.keys()].filter((heading) => !["Task scope", "Budget"].includes(heading) && !nodes.has(heading)).map((heading) => `Unknown workflow section ## ${heading}; content is not executed`);
  const nodePrompts = /* @__PURE__ */ new Map();
  const nodeBranches = /* @__PURE__ */ new Map();
  const nodeMeta = /* @__PURE__ */ new Map();
  for (const [heading, body] of h2Sections) {
    if (heading === "Task scope") continue;
    if (!nodes.has(heading)) continue;
    const { meta, rest } = parseNodeFrontMatter(body);
    const node = nodes.get(heading);
    const h3 = extractH3Sections(rest);
    const beforeH3 = rest.slice(0, headings(rest, 3)[0]?.start ?? rest.length).trim();
    nodePrompts.set(heading, node.type === "judge" ? beforeH3 : rest);
    if (Object.keys(meta).length > 0) {
      nodeMeta.set(heading, meta);
      const node2 = nodes.get(heading);
      if (meta.thinking) node2.thinking = meta.thinking;
      if (meta.inputs) node2.inputs = meta.inputs;
      if (meta.outputs) node2.outputs = meta.outputs;
      if (meta.requiredText) {
        if (node2.type !== "exec" && node2.type !== "exec-parallel") {
          throw new Error(`Node ${heading}: requiredText requires an exec or exec-parallel node`);
        }
        node2.requiredText = meta.requiredText;
      }
      if (meta.slotResults) {
        if (node2.type !== "exec-parallel" || node2.outputs?.includes(meta.slotResults)) {
          throw new Error(`Node ${heading}: slotResults requires a distinct output key on an exec-parallel node`);
        }
        node2.slotResults = meta.slotResults;
      }
      if (meta.parallel !== void 0 && node2.type !== "exec-parallel") throw new Error(`Node ${heading}: parallel requires exec-parallel`);
      if (meta.parallel !== void 0 && node2.type === "exec-parallel") {
        node2.parallelCount = meta.parallel;
      }
    }
    if (node.type === "judge") {
      if (h3.size > 0) nodeBranches.set(heading, h3);
    } else {
      if (h3.has("Steps")) throw new Error(`Node ${heading}: ### Steps is unsupported; keep a prose checklist in the prompt or use explicit nodes`);
      if (h3.has("Acceptance") || h3.has("Checks")) {
        if (node.type !== "exec" && node.type !== "exec-parallel") throw new Error(`Node ${heading}: Acceptance and Checks require exec or exec-parallel`);
        if (h3.has("Acceptance")) {
          node.acceptanceItems = parseItems(h3.get("Acceptance"), "a");
          if (node.acceptanceItems.some((item) => /::\s*(test|run|verify):/.test(item.text))) throw new Error("Inline Acceptance test/run syntax is unsupported; declare an allowlisted command under ### Checks");
        }
        if (h3.has("Checks")) node.checks = parseItems(h3.get("Checks"), "c").map((item) => ({ id: item.id, ...parseDeclaredCheck(item.text) }));
      }
    }
  }
  return { title, taskScope, workflowId, nodes, edges, nodePrompts, nodeBranches, nodeMeta, mermaidText, fullText, budget, warnings };
}
function injectWorkflowId(filePath, workflowId) {
  let text = fs3.readFileSync(filePath, "utf-8");
  if (text.includes("workflowId:")) {
    text = text.replace(/workflowId:\s*wf_[a-f0-9A-F-]+/, `workflowId: ${workflowId}`);
  } else {
    text = text.replace(/^(## Task scope\s*\n)/m, `$1
workflowId: ${workflowId}
`);
  }
  fs3.writeFileSync(filePath, text, "utf-8");
}

// src/engine/session.ts
var fs4 = __toESM(require("fs"));
var path2 = __toESM(require("path"));
var crypto = __toESM(require("crypto"));
var SESSIONS_DIR = path2.join(
  process.env.HOME ?? "/tmp",
  ".dynamic-workflow",
  "sessions"
);
function sessionsDir() {
  return path2.resolve(process.env.DW_SESSIONS_DIR ?? SESSIONS_DIR);
}
function ensureDir(dir) {
  if (!fs4.existsSync(dir)) fs4.mkdirSync(dir, { recursive: true });
}
function newSessionId() {
  return crypto.randomBytes(8).toString("hex");
}
function newAttemptId() {
  return "att_" + crypto.randomBytes(6).toString("hex");
}
function hashText(text) {
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}
function hashFile(filePath) {
  const data = fs4.readFileSync(filePath);
  return crypto.createHash("sha256").update(data).digest("hex").slice(0, 16);
}
function createSession(flowText, startNodeId, customDir, deferred = false) {
  const dir = customDir ?? sessionsDir();
  ensureDir(dir);
  const sessionId = newSessionId();
  const stateFile = path2.join(dir, `${sessionId}.json`);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const state = {
    sessionId,
    stateFile,
    flowVersion: hashText(flowText),
    flowText,
    vmState: {
      currentNodeId: startNodeId,
      status: "running",
      failureCount: 0,
      visitCounts: {},
      context: {}
    },
    execution: { attempts: [], decisions: [], failures: [] },
    finished: false,
    createdAt: now,
    updatedAt: now,
    revision: 1
  };
  if (deferred) deferSessionWrites(state);
  else writeSession(state);
  return state;
}
function withSessionLock(sessionId, action) {
  if (!/^[a-f0-9]{16}$/.test(sessionId)) throw new Error("Invalid session ID");
  const lock = path2.join(sessionsDir(), `${sessionId}.lock`);
  const sleeper = new Int32Array(new SharedArrayBuffer(4));
  const deadline = Date.now() + 3e4;
  for (; ; ) {
    try {
      fs4.mkdirSync(lock);
      break;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      if (Date.now() >= deadline) throw new Error(`Session is locked: ${lock}`);
      Atomics.wait(sleeper, 0, 0, 25);
    }
  }
  try {
    return action();
  } finally {
    fs4.rmdirSync(lock);
  }
}
function readSession(sessionId, dir) {
  const stateFile = path2.join(dir ?? sessionsDir(), `${sessionId}.json`);
  if (!fs4.existsSync(stateFile)) {
    throw new Error(`Session not found: ${sessionId} (looked for ${stateFile})`);
  }
  return JSON.parse(fs4.readFileSync(stateFile, "utf-8"));
}
function writeSession(state) {
  ensureDir(path2.dirname(state.stateFile));
  const tmp = state.stateFile + ".tmp";
  fs4.writeFileSync(tmp, JSON.stringify(state, null, 2), "utf-8");
  fs4.renameSync(tmp, state.stateFile);
}
var deferredStates = /* @__PURE__ */ new WeakSet();
function deferSessionWrites(state) {
  deferredStates.add(state);
  return state;
}
function updateSession(state, patch) {
  const next = {
    ...state,
    ...patch,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    revision: state.revision + 1
  };
  if (deferredStates.has(state)) deferSessionWrites(next);
  else writeSession(next);
  return next;
}
function openAttempt(state, nodeId, parallelSlot) {
  const attemptId = newAttemptId();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const attempt = {
    id: attemptId,
    nodeId,
    ...parallelSlot !== void 0 ? { parallelSlot } : {},
    status: "running",
    createdAt: now
  };
  const updated = updateSession(state, {
    execution: {
      ...state.execution,
      attempts: [...state.execution.attempts, attempt]
    }
  });
  return { state: updated, attemptId };
}
function currentAttempt(state) {
  const nodeId = state.vmState.currentNodeId;
  for (let i = state.execution.attempts.length - 1; i >= 0; i--) {
    const a = state.execution.attempts[i];
    if (a.nodeId === nodeId && !a.sealed) return a;
  }
  return void 0;
}
function findAttempt(state, attemptId) {
  return state.execution.attempts.find((a) => a.id === attemptId);
}
function patchAttempt(state, attemptId, patch) {
  const attempts = state.execution.attempts.map((a) => {
    if (a.id !== attemptId) return a;
    if (a.sealed) throw new Error(`Attempt ${attemptId} is already sealed`);
    return { ...a, ...patch };
  });
  return updateSession(state, { execution: { ...state.execution, attempts } });
}
function sealAttempt(state, attemptId, status, extraFields) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const attempts = state.execution.attempts.map((a) => {
    if (a.id !== attemptId) return a;
    const artifactHashes = {};
    for (const p of a.handoff?.artifacts ?? []) {
      try {
        artifactHashes[p] = hashFile(p);
      } catch {
      }
    }
    return {
      ...a,
      ...extraFields,
      status,
      completedAt: now,
      sealed: true,
      sealedAt: now,
      handoffHash: a.handoff ? hashText(JSON.stringify(a.handoff)) : void 0,
      artifactHashes
    };
  });
  return updateSession(state, { execution: { ...state.execution, attempts } });
}

// src/commands/doctor.ts
var WORKFLOW_ID_RE = /^wf_[a-f0-9A-F]{8}([a-f0-9A-F-]*)$/;
function runDoctor(filePath, opts) {
  const abs = path3.resolve(filePath);
  if (!fs5.existsSync(abs)) {
    die(`File not found: ${abs}`, opts.json);
  }
  const fullText = fs5.readFileSync(abs, "utf-8");
  const result = validate(fullText, abs);
  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
  if (!result.valid) process.exit(1);
}
function validate(fullText, filePath) {
  const issues = [];
  let wf;
  try {
    wf = parseWorkflowText(fullText);
  } catch (e) {
    return {
      valid: false,
      errors: [String(e instanceof Error ? e.message : e)],
      warnings: []
    };
  }
  const { nodes, edges, nodePrompts, nodeBranches, workflowId } = wf;
  for (const message of wf.warnings ?? []) issues.push({ kind: "warning", message });
  if (nodes.size === 0) {
    issues.push({ kind: "error", message: "No nodes found in Mermaid flowchart" });
  }
  const starts = [...nodes.values()].filter((n) => n.type === "start");
  if (starts.length === 0) {
    issues.push({ kind: "error", message: "No start node found (declare :::start)" });
  } else if (starts.length > 1) {
    issues.push({ kind: "error", message: `Multiple start nodes: ${starts.map((n) => n.id).join(", ")}` });
  } else {
    const outs = outgoingEdges(starts[0].id, edges);
    if (outs.length !== 1) {
      issues.push({ kind: "error", message: `start node ${starts[0].id} must have exactly one outgoing edge (got ${outs.length})` });
    } else if (outs[0].label && outs[0].label !== "") {
      issues.push({ kind: "warning", message: `start node edge should be unlabeled (found label "${outs[0].label}")` });
    }
  }
  const ends = [...nodes.values()].filter((n) => n.type === "end");
  if (ends.length === 0) {
    issues.push({ kind: "error", message: "No end node found (declare :::end)" });
  } else {
    for (const e of ends) {
      const outs = outgoingEdges(e.id, edges);
      if (outs.length > 0) {
        issues.push({ kind: "error", message: `end node ${e.id} must have no outgoing edges` });
      }
    }
  }
  for (const node of nodes.values()) {
    if (node.type === "exec" || node.type === "exec-parallel") {
      if (!nodePrompts.has(node.id)) {
        issues.push({ kind: "error", message: `exec node ${node.id} has no ## ${node.id} prompt section` });
      }
      const outs = outgoingEdges(node.id, edges);
      if (outs.length > 1) {
        issues.push({ kind: "error", message: `exec node ${node.id} must have at most one outgoing edge (got ${outs.length}); put choices in a judge or human node` });
      }
    }
  }
  for (const node of nodes.values()) {
    if (node.type === "judge") {
      if (!nodePrompts.has(node.id)) {
        issues.push({ kind: "error", message: `judge node ${node.id} has no ## ${node.id} prompt section` });
      }
      const outs = outgoingEdges(node.id, edges);
      if (outs.length < 2) {
        issues.push({ kind: "error", message: `judge node ${node.id} must have at least 2 labeled outgoing edges (got ${outs.length})` });
      }
      if (outs.some((edge) => !edge.label) || new Set(outs.map((edge) => edge.label)).size !== outs.length) {
        issues.push({ kind: "error", message: `judge node ${node.id} needs unique nonempty branch labels` });
      }
      const edgeLabels = new Set(outs.map((e) => e.label ?? "").filter(Boolean));
      const branches = nodeBranches.get(node.id);
      for (const label2 of edgeLabels) {
        if (!branches?.has(label2)) {
          issues.push({ kind: "error", message: `judge node ${node.id} is missing ### ${label2} criteria section` });
        }
      }
      if (branches) {
        for (const label2 of branches.keys()) {
          if (!edgeLabels.has(label2)) {
            issues.push({ kind: "warning", message: `judge node ${node.id}: criteria section "### ${label2}" has no matching edge label` });
          }
        }
      }
    }
  }
  for (const node of nodes.values()) {
    if (node.type === "human") {
      const outs = outgoingEdges(node.id, edges);
      const labeled = outs.filter((e) => e.label && e.label !== "");
      if (labeled.length < 2) {
        issues.push({ kind: "error", message: `human node ${node.id} must have at least 2 labeled outgoing edges` });
      }
      if (labeled.length !== outs.length || new Set(labeled.map((edge) => edge.label)).size !== outs.length) {
        issues.push({ kind: "error", message: `human node ${node.id} needs unique nonempty branch labels` });
      }
    }
  }
  if (!wf.taskScope) {
    issues.push({ kind: "warning", message: "No ## Task scope section found (recommended before first run)" });
  }
  const MERMAID_RESERVED = ["end", "start", "default"];
  for (const node of nodes.values()) {
    if (MERMAID_RESERVED.includes(node.type)) {
      issues.push({
        kind: "warning",
        message: `Node ${node.id} uses :::${node.type} \u2014 "${node.type}" is a Mermaid reserved keyword; the HTML report will rename it automatically for rendering`
      });
    }
  }
  checkDataFlow(wf, issues);
  let resolvedId = workflowId;
  let workflowIdWritten = false;
  if (workflowId && !WORKFLOW_ID_RE.test(workflowId)) {
    issues.push({ kind: "warning", message: `workflowId "${workflowId}" does not match expected format wf_<hex>` });
  }
  if (!workflowId && filePath && !issues.some((issue) => issue.kind === "error")) {
    const generated = "wf_" + hashText(String(Date.now()) + fullText).slice(0, 8);
    try {
      injectWorkflowId(filePath, generated);
      resolvedId = generated;
      workflowIdWritten = true;
      issues.push({ kind: "warning", message: `No workflowId found; generated and wrote ${generated} to ## Task scope` });
    } catch (e) {
      issues.push({ kind: "warning", message: `Failed to write workflowId: ${e}` });
    }
  }
  const errors = issues.filter((i) => i.kind === "error").map((i) => i.message);
  const warnings = issues.filter((i) => i.kind === "warning").map((i) => i.message);
  return {
    valid: errors.length === 0,
    workflowId: resolvedId,
    workflowIdWritten,
    errors,
    warnings
  };
}
function checkDataFlow(wf, issues) {
  const start = [...wf.nodes.values()].find((n) => n.type === "start");
  if (!start) return;
  const available = /* @__PURE__ */ new Map([[start.id, /* @__PURE__ */ new Set()]]);
  const queue = [start.id];
  while (queue.length) {
    const id = queue.shift();
    const node = wf.nodes.get(id);
    if (!node) continue;
    const outgoing = new Set(available.get(id));
    if (node.type === "exec" || node.type === "exec-parallel") {
      for (const key of node.outputs ?? []) outgoing.add(key);
      if (node.slotResults) outgoing.add(node.slotResults);
    }
    for (const edge of outgoingEdges(id, wf.edges)) {
      const previous = available.get(edge.to);
      const next = previous ? new Set([...previous].filter((key) => outgoing.has(key))) : outgoing;
      if (!previous || next.size !== previous.size) {
        available.set(edge.to, next);
        queue.push(edge.to);
      }
    }
  }
  for (const [id, keys] of available) {
    for (const key of wf.nodes.get(id)?.inputs ?? []) {
      if (!keys.has(key)) issues.push({
        kind: "error",
        message: `Node ${id} requires "${key}" but some incoming path does not produce it`
      });
    }
  }
}
function printHuman(r) {
  if (r.valid) {
    console.log("\u2713 Workflow is valid");
  } else {
    console.error("\u2717 Workflow has errors");
  }
  for (const e of r.errors) console.error(`  error: ${e}`);
  for (const w of r.warnings) console.warn(`  warn:  ${w}`);
  if (r.workflowId) {
    const tag = r.workflowIdWritten ? " (written)" : "";
    console.log(`  workflowId: ${r.workflowId}${tag}`);
  }
}
function die(msg, json) {
  if (json) {
    console.error(JSON.stringify({ valid: false, errors: [msg], warnings: [] }));
  } else {
    console.error(msg);
  }
  process.exit(1);
}

// src/commands/run.ts
var fs6 = __toESM(require("fs"));
var path4 = __toESM(require("path"));
var https = __toESM(require("https"));
var http = __toESM(require("http"));

// src/engine/contracts.ts
function missingContextKeys(keys, context) {
  return (keys ?? []).filter((key) => context == null || !Object.prototype.hasOwnProperty.call(context, key));
}
function coverageErrors(node, coverage, requireAll = true) {
  if (!node.acceptanceItems?.length && coverage === void 0) return [];
  if (!Array.isArray(coverage)) return ["Acceptance coverage must be an array of {id, evidence}"];
  const seen = /* @__PURE__ */ new Set();
  const errors = [];
  const allowed = new Set((node.acceptanceItems ?? []).map((item) => item.id));
  for (const item of coverage) {
    if (!item || typeof item !== "object" || typeof item.id !== "string" || typeof item.evidence !== "string" || !item.evidence.trim()) {
      errors.push("Each acceptance coverage item needs an id and nonempty evidence");
      continue;
    }
    if (seen.has(item.id)) errors.push(`Duplicate acceptance coverage: ${item.id}`);
    if (!allowed.has(item.id)) errors.push(`Unknown acceptance coverage: ${item.id}`);
    seen.add(item.id);
  }
  for (const item of requireAll ? node.acceptanceItems ?? [] : []) {
    if (!seen.has(item.id)) errors.push(`Missing acceptance coverage ${item.id}: ${item.text}`);
  }
  return errors;
}
function validateCoverage(node, acceptance) {
  return acceptance?.verdict === "pass" ? coverageErrors(node, acceptance.coverage) : [];
}

// src/engine/vm.ts
var MAX_RETRIES_BEFORE_PAUSE = 2;
function startSession(wf, state) {
  const startNode = [...wf.nodes.values()].find((n) => n.type === "start");
  if (!startNode) throw new Error("Workflow has no :::start node");
  const s2 = updateSession(state, {
    vmState: { ...state.vmState, currentNodeId: startNode.id, status: "running" }
  });
  return enterNode(wf, s2);
}
function advanceSession(wf, state) {
  if (state.finished) throw new Error(`Session ${state.sessionId} is already finished`);
  if (state.vmState.status === "paused") {
    throw new Error(
      `Session paused at ${state.vmState.currentNodeId}: ` + (state.execution.pause?.reason ?? "user input required")
    );
  }
  const nodeId = state.vmState.currentNodeId;
  const node = wf.nodes.get(nodeId);
  if (!node) throw new Error(`Unknown node: ${nodeId}`);
  assertInputs(node, state);
  if (node.type === "exec") return advanceExec(wf, state, nodeId);
  if (node.type === "exec-parallel") return advanceParallel(wf, state, nodeId);
  return enterNode(wf, state, false);
}
function applyChoice(wf, state, branch, reason) {
  if (state.finished) throw new Error(`Session ${state.sessionId} is already finished`);
  const nodeId = state.vmState.currentNodeId;
  if (state.vmState.status === "paused") {
    const pause = state.execution.pause;
    if (pause?.kind === "budget" && branch !== "stop") throw new Error("Budget pause requires --budget with increased limits and --reason, or --choice stop");
    if (branch !== "retry" && branch !== "stop") {
      throw new Error('A paused session requires --choice "retry" or --choice "stop"');
    }
    const stopped = branch === "stop";
    const resumed = updateSession(state, {
      finished: stopped,
      execution: {
        ...state.execution,
        decisions: [
          ...state.execution.decisions,
          { nodeId, branch, reason, at: (/* @__PURE__ */ new Date()).toISOString() }
        ],
        pause: void 0,
        approval: void 0,
        retry: void 0
      },
      vmState: {
        ...state.vmState,
        status: stopped ? "finished" : "running",
        failureCount: 0,
        gateRetryCounts: pause?.kind === "gate" ? { ...state.vmState.gateRetryCounts, [nodeId]: 0 } : state.vmState.gateRetryCounts
      }
    });
    if (stopped) {
      return { state: resumed, result: {
        output: { type: "end", id: nodeId },
        sessionId: resumed.sessionId,
        stateFile: resumed.stateFile
      } };
    }
    if (pause?.kind === "gate" && pause.pendingBranch) {
      return applyChoice(wf, resumed, pause.pendingBranch, reason ?? pause.pendingReason);
    }
    return enterNode(wf, resumed);
  }
  const type = wf.nodes.get(nodeId)?.type;
  if (type !== "judge" && type !== "human") throw new Error("Branch choices require a judge or human node");
  assertInputs(wf.nodes.get(nodeId), state);
  const outs = outgoingEdges(nodeId, wf.edges);
  const edge = outs.find((e) => (e.label ?? "") === branch);
  if (!edge) {
    const available = outs.map((e) => e.label ?? "").join(", ");
    throw new Error(`Branch "${branch}" not found on node ${nodeId}. Available: ${available}`);
  }
  const retry = type === "judge" && canReach(wf, edge.to, nodeId);
  const counts = state.vmState.gateRetryCounts ?? {};
  const previous = Object.prototype.hasOwnProperty.call(counts, nodeId) ? counts[nodeId] : 0;
  const gateRetries = retry ? previous + 1 : 0;
  if (retry && gateRetries >= MAX_RETRIES_BEFORE_PAUSE) {
    const at = (/* @__PURE__ */ new Date()).toISOString();
    const paused = updateSession(state, {
      vmState: { ...state.vmState, status: "paused", gateRetryCounts: { ...counts, [nodeId]: gateRetries } },
      execution: {
        ...state.execution,
        decisions: [...state.execution.decisions, { nodeId, branch, reason, at, routed: false }],
        pause: {
          nodeId,
          kind: "gate",
          reason: `${gateRetries} judge retry decisions`,
          at,
          failureCount: gateRetries,
          pendingBranch: branch,
          pendingReason: reason
        }
      }
    });
    return { state: paused, result: {
      output: { type: "ask", id: nodeId, choices: ["retry", "stop"], confirmation: buildPauseConfirmation(paused, wf.nodes.get(nodeId)) },
      sessionId: paused.sessionId,
      stateFile: paused.stateFile
    } };
  }
  let s2 = updateSession(state, {
    execution: {
      ...state.execution,
      decisions: [
        ...state.execution.decisions,
        { nodeId, branch, reason, at: (/* @__PURE__ */ new Date()).toISOString() }
      ],
      pause: void 0,
      approval: void 0,
      retry: void 0
    },
    vmState: {
      ...state.vmState,
      status: "running",
      failureCount: 0,
      currentNodeId: edge.to,
      gateRetryCounts: { ...counts, [nodeId]: gateRetries }
    }
  });
  return enterNode(wf, s2);
}
function enterNode(wf, state, countVisit = true) {
  const nodeId = state.vmState.currentNodeId;
  const node = wf.nodes.get(nodeId);
  if (!node) throw new Error(`Unknown node: ${nodeId}`);
  assertInputs(node, state);
  if (countVisit) {
    const exceeded = budgetExceeded(wf, state);
    if (exceeded) {
      const paused = updateSession(state, {
        vmState: { ...state.vmState, status: "paused" },
        execution: { ...state.execution, pause: {
          nodeId,
          kind: "budget",
          reason: `${exceeded.scope} visit budget exhausted (${exceeded.used}/${exceeded.limit})`,
          at: (/* @__PURE__ */ new Date()).toISOString(),
          failureCount: state.vmState.failureCount,
          budget: exceeded
        } }
      });
      return { state: paused, result: {
        output: {
          type: "paused",
          id: nodeId,
          choices: ["stop"],
          budget: exceeded,
          nextAction: "raise-budget",
          confirmation: buildPauseConfirmation(paused, node)
        },
        sessionId: paused.sessionId,
        stateFile: paused.stateFile
      } };
    }
    const visitCounts = { ...state.vmState.visitCounts };
    const previous = Object.prototype.hasOwnProperty.call(visitCounts, nodeId) ? visitCounts[nodeId] : 0;
    Object.defineProperty(visitCounts, nodeId, { value: previous + 1, enumerable: true, writable: true, configurable: true });
    state = updateSession(state, { vmState: { ...state.vmState, visitCounts } });
  }
  switch (node.type) {
    case "start": {
      const outs = outgoingEdges(nodeId, wf.edges);
      if (outs.length !== 1) throw new Error(`start node ${nodeId} must have exactly one outgoing edge`);
      const s2 = updateSession(state, { vmState: { ...state.vmState, currentNodeId: outs[0].to } });
      return enterNode(wf, s2);
    }
    case "exec": {
      const prompt = resolvePrompt(wf, state, nodeId);
      const { state: s2, attemptId } = openAttempt(state, nodeId);
      const output = {
        type: "exec",
        id: nodeId,
        prompt,
        attemptId,
        thinking: node.thinking,
        acceptanceItems: node.acceptanceItems,
        checks: node.checks
      };
      return { state: s2, result: { output, sessionId: s2.sessionId, stateFile: s2.stateFile } };
    }
    case "exec-parallel": {
      const slots = state.vmState.pendingParallelSlots ?? Array.from({ length: node.parallelCount ?? 2 }, (_, i) => i);
      let next = state;
      for (const slot of slots) next = openAttempt(next, nodeId, slot).state;
      next = updateSession(next, { vmState: { ...next.vmState, pendingParallelSlots: slots } });
      return parallelOutput(wf, next);
    }
    case "judge": {
      const criteria = [...wf.nodeBranches.get(nodeId) ?? []].map(([branch, text]) => `### ${branch}
${text}`);
      const prompt = [resolvePrompt(wf, state, nodeId), ...criteria].join("\n\n");
      const outs = outgoingEdges(nodeId, wf.edges);
      const choices = outs.map((e) => e.label ?? "").filter(Boolean);
      const output = {
        type: "ask",
        id: nodeId,
        judge_prompt: prompt,
        choices,
        thinking: node.thinking,
        confirmation: buildConfirmation(state, node, choices)
      };
      return { state, result: { output, sessionId: state.sessionId, stateFile: state.stateFile } };
    }
    case "human": {
      const outs = outgoingEdges(nodeId, wf.edges);
      const choices = outs.map((e) => e.label ?? "").filter(Boolean);
      const prompt = wf.nodePrompts.get(nodeId);
      const output = {
        type: "ask",
        id: nodeId,
        prompt,
        choices,
        confirmation: buildConfirmation(state, node, choices)
      };
      return { state, result: { output, sessionId: state.sessionId, stateFile: state.stateFile } };
    }
    case "end": {
      const s2 = updateSession(state, {
        finished: true,
        vmState: { ...state.vmState, status: "finished" }
      });
      return { state: s2, result: { output: { type: "end", id: nodeId }, sessionId: s2.sessionId, stateFile: s2.stateFile } };
    }
  }
}
function advanceExec(wf, state, nodeId) {
  const attempt = currentAttempt(state);
  if (!attempt) return enterNode(wf, state);
  const { valid, errors, verificationResults } = validateAndVerify(wf.nodes.get(nodeId), attempt.handoff, attempt.acceptance);
  if (!valid) {
    const prompt = resolvePrompt(wf, state, nodeId);
    const output = {
      type: "exec",
      id: nodeId,
      prompt,
      attemptId: attempt.id,
      confirmation: { validationErrors: errors },
      acceptanceItems: wf.nodes.get(nodeId)?.acceptanceItems,
      checks: wf.nodes.get(nodeId)?.checks
    };
    return { state, result: { output, sessionId: state.sessionId, stateFile: state.stateFile } };
  }
  let s = sealAttempt(
    state,
    attempt.id,
    attempt.acceptance.verdict === "pass" ? "completed" : "failed",
    { verificationResults }
  );
  if (attempt.acceptance.verdict === "pass") {
    const node = wf.nodes.get(nodeId);
    const ctx = { ...s.vmState.context };
    if (node?.outputs && attempt.handoff?.context) {
      for (const key of node.outputs) {
        if (Object.prototype.hasOwnProperty.call(attempt.handoff.context, key)) {
          Object.defineProperty(ctx, key, {
            value: attempt.handoff.context[key],
            enumerable: true,
            writable: true,
            configurable: true
          });
        }
      }
    }
    s = updateSession(s, { vmState: { ...s.vmState, failureCount: 0, context: ctx } });
    const outs = outgoingEdges(nodeId, wf.edges);
    if (outs.length === 0) {
      s = updateSession(s, { finished: true, vmState: { ...s.vmState, status: "finished" } });
      return { state: s, result: { output: { type: "end", id: nodeId }, sessionId: s.sessionId, stateFile: s.stateFile } };
    }
    const s2 = updateSession(s, { vmState: { ...s.vmState, currentNodeId: outs[0].to } });
    return enterNode(wf, s2);
  } else {
    const failureCount = state.vmState.failureCount + 1;
    s = updateSession(s, {
      execution: {
        ...s.execution,
        failures: [
          ...s.execution.failures,
          { nodeId, attemptId: attempt.id, reason: attempt.acceptance.summary, at: (/* @__PURE__ */ new Date()).toISOString() }
        ]
      },
      vmState: { ...s.vmState, failureCount }
    });
    if (failureCount >= MAX_RETRIES_BEFORE_PAUSE) {
      s = updateSession(s, {
        vmState: { ...s.vmState, status: "paused" },
        execution: {
          ...s.execution,
          pause: { nodeId, reason: `${failureCount} consecutive acceptance failures`, at: (/* @__PURE__ */ new Date()).toISOString(), failureCount }
        }
      });
      const output = {
        type: "ask",
        id: nodeId,
        choices: ["retry", "stop"],
        confirmation: buildPauseConfirmation(s, wf.nodes.get(nodeId))
      };
      return { state: s, result: { output, sessionId: s.sessionId, stateFile: s.stateFile } };
    }
    return enterNode(wf, s);
  }
}
function advanceParallel(wf, state, nodeId) {
  const active = state.execution.attempts.filter((a) => a.nodeId === nodeId && !a.sealed);
  if (!active.length) return enterNode(wf, state);
  if (active.some((a) => !a.handoff || !a.acceptance)) return parallelOutput(wf, state);
  let next = state;
  const node = wf.nodes.get(nodeId);
  const accepted = [];
  const failed = [];
  for (const id of new Set(state.vmState.acceptedParallelAttempts ?? [])) {
    const attempt = state.execution.attempts.find((a) => a.id === id && a.nodeId === nodeId);
    if (!attempt) throw new Error(`Retained parallel attempt ${id} is missing from node ${nodeId}`);
    const errors = retainedArtifactErrors(attempt);
    if (!errors.length) errors.push(...validateAndVerify(node, attempt.handoff, attempt.acceptance).errors);
    if (!errors.length && attempt.acceptance?.verdict === "pass") accepted.push(id);
    else failed.push({ attempt, reason: errors.join("; ") || "Retained parallel attempt no longer passes" });
  }
  for (const attempt of active) {
    const verification = validateAndVerify(node, attempt.handoff, attempt.acceptance);
    const passed = verification.valid && attempt.acceptance?.verdict === "pass";
    next = sealAttempt(next, attempt.id, passed ? "completed" : "failed", {
      verificationResults: verification.verificationResults
    });
    if (passed) accepted.push(attempt.id);
    else failed.push({ attempt, reason: verification.errors.join("; ") || attempt.acceptance.summary });
  }
  if (failed.length) {
    const failureCount = state.vmState.failureCount + 1;
    const at = (/* @__PURE__ */ new Date()).toISOString();
    next = updateSession(next, {
      execution: {
        ...next.execution,
        failures: [...next.execution.failures, ...failed.map(({ attempt, reason }) => ({
          nodeId,
          attemptId: attempt.id,
          at,
          reason
        }))]
      },
      vmState: {
        ...next.vmState,
        failureCount,
        acceptedParallelAttempts: accepted,
        pendingParallelSlots: [...new Set(failed.map(({ attempt }) => attempt.parallelSlot))].sort((a, b) => a - b)
      }
    });
    if (failureCount < MAX_RETRIES_BEFORE_PAUSE) return enterNode(wf, next);
    next = updateSession(next, {
      vmState: { ...next.vmState, status: "paused" },
      execution: {
        ...next.execution,
        pause: { nodeId, reason: `${failureCount} consecutive parallel failures`, at, failureCount }
      }
    });
    const output = {
      type: "ask",
      id: nodeId,
      choices: ["retry", "stop"],
      confirmation: buildPauseConfirmation(next, node)
    };
    return { state: next, result: { output, sessionId: next.sessionId, stateFile: next.stateFile } };
  }
  const results = next.execution.attempts.filter((a) => accepted.includes(a.id)).sort((a, b) => a.parallelSlot - b.parallelSlot);
  const context = { ...state.vmState.context };
  for (const attempt of results) {
    const values = attempt.handoff?.context ?? {};
    for (const key of node.outputs ?? []) {
      if (Object.prototype.hasOwnProperty.call(values, key)) Object.defineProperty(context, key, {
        value: values[key],
        enumerable: true,
        writable: true,
        configurable: true
      });
    }
  }
  if (node.slotResults) {
    context[node.slotResults] = results.map((a) => ({
      slot: a.parallelSlot,
      artifacts: a.handoff.artifacts,
      context: a.handoff.context ?? {}
    }));
  }
  let s = updateSession(next, {
    vmState: {
      ...next.vmState,
      failureCount: 0,
      context,
      pendingParallelSlots: void 0,
      acceptedParallelAttempts: void 0
    }
  });
  const outs = outgoingEdges(nodeId, wf.edges);
  if (outs.length === 0) {
    s = updateSession(s, { finished: true, vmState: { ...s.vmState, status: "finished" } });
    return { state: s, result: { output: { type: "end", id: nodeId }, sessionId: s.sessionId, stateFile: s.stateFile } };
  }
  const s2 = updateSession(s, { vmState: { ...s.vmState, currentNodeId: outs[0].to } });
  return enterNode(wf, s2);
}
function parallelOutput(wf, state) {
  const id = state.vmState.currentNodeId;
  const attempts = state.execution.attempts.filter((a) => a.nodeId === id && !a.sealed && (!a.handoff || !a.acceptance));
  const parallelSlots = attempts.map((a) => ({ slot: a.parallelSlot, attemptId: a.id }));
  const output = {
    type: "exec-parallel",
    id,
    prompt: resolvePrompt(wf, state, id),
    thinking: wf.nodes.get(id)?.thinking,
    acceptanceItems: wf.nodes.get(id)?.acceptanceItems,
    checks: wf.nodes.get(id)?.checks,
    parallelSlots,
    parallelAttemptIds: parallelSlots.map((s) => s.attemptId),
    confirmation: { pendingSlots: parallelSlots.map((s) => s.attemptId) }
  };
  return { state, result: { output, sessionId: state.sessionId, stateFile: state.stateFile } };
}
function assertInputs(node, state) {
  const missing = missingContextKeys(node.inputs, state.vmState.context);
  if (missing.length) throw new Error(`Missing required inputs for node ${node.id}: ${missing.join(", ")}`);
}
function retainedArtifactErrors(attempt) {
  const errors = [];
  for (const artifact of attempt.handoff?.artifacts ?? []) {
    const saved = attempt.artifactHashes?.[artifact];
    try {
      if (!saved || hashFile(artifact) !== saved) errors.push(`Retained artifact hash mismatch: ${artifact}`);
    } catch {
      errors.push(`Retained artifact is missing or unreadable: ${artifact}`);
    }
  }
  return errors;
}
function resolvePrompt(wf, state, nodeId) {
  let prompt = wf.nodePrompts.get(nodeId) ?? `Execute node ${nodeId}`;
  const items = wf.nodes.get(nodeId)?.acceptanceItems;
  if (items?.length) prompt += "\n\nRequired acceptance coverage IDs:\n" + items.map((item) => `- ${item.id}: ${item.text}`).join("\n");
  const ctx = { flowVersion: state.flowVersion, ...state.vmState.context };
  return prompt.replace(
    /\{\{(\w+)\}\}/g,
    (_, key) => Object.prototype.hasOwnProperty.call(ctx, key) ? typeof ctx[key] === "object" ? JSON.stringify(ctx[key]) : String(ctx[key]) : `{{${key}}}`
  );
}
function validateAndVerify(node, handoff, acceptance) {
  const errors = [];
  if (!handoff) {
    errors.push("handoff is missing");
  } else {
    if (!handoff.summary?.trim()) errors.push("handoff.summary is empty");
    if (acceptance?.verdict === "pass") {
      const missing = missingContextKeys(node.outputs, handoff.context);
      if (missing.length) errors.push(`Missing declared outputs for node ${node.id}: ${missing.join(", ")}`);
      for (const artifact of handoff.artifacts ?? []) {
        try {
          hashFile(artifact);
        } catch {
          errors.push(`Artifact is missing or unreadable: ${artifact}`);
        }
      }
    }
    if (acceptance?.verdict === "pass" && !handoff.artifacts?.length) errors.push("handoff.artifacts must contain at least one path");
    if (acceptance?.verdict === "pass" && !node.requiredText?.length && !handoff.verification?.length && !node.checks?.length) errors.push("handoff.verification must contain at least one check");
  }
  if (!acceptance) {
    errors.push("acceptance is missing");
  } else {
    if (!acceptance.verdict) errors.push("acceptance.verdict is missing");
    if (!acceptance.summary?.trim()) errors.push("acceptance.summary is empty");
    if (!acceptance.evidence?.trim()) errors.push("acceptance.evidence is empty");
  }
  errors.push(...validateCoverage(node, acceptance));
  if (errors.length > 0) return { valid: false, errors, verificationResults: [] };
  const verificationResults = [
    ...runVerification(handoff.verification ?? []),
    ...acceptance.verdict === "pass" ? verifyRequiredText(node.requiredText, handoff.artifacts) : [],
    ...acceptance.verdict === "pass" ? declaredChecks(node) : []
  ];
  const failed = verificationResults.filter((r) => !r.passed);
  if (failed.length > 0) {
    for (const r of failed) {
      errors.push(`Verification failed: ${r.command.label ?? r.command.check} \u2014 ${r.failReason}`);
    }
    return { valid: false, errors, verificationResults };
  }
  return { valid: true, errors: [], verificationResults };
}
function buildConfirmation(state, node, choices) {
  const last = state.execution.attempts.filter((a) => a.nodeId === node.id).at(-1);
  return { nodeId: node.id, nodeLabel: node.label, choices, failureCount: state.vmState.failureCount, lastAcceptance: last?.acceptance, pauseReason: state.execution.pause?.reason };
}
function buildPauseConfirmation(state, node) {
  const failures = state.execution.failures.filter((f) => f.nodeId === node.id);
  return {
    nodeId: node.id,
    nodeLabel: node.label,
    failureCount: state.execution.pause?.failureCount ?? state.vmState.failureCount,
    pauseReason: state.execution.pause?.reason,
    pauseKind: state.execution.pause?.kind,
    pendingBranch: state.execution.pause?.pendingBranch,
    failures
  };
}
function canReach(wf, from, target) {
  const seen = /* @__PURE__ */ new Set();
  const queue = [from];
  while (queue.length) {
    const id = queue.pop();
    if (id === target) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const edge of outgoingEdges(id, wf.edges)) queue.push(edge.to);
  }
  return false;
}
function budgetExceeded(wf, state, limits = effectiveBudget(wf, state)) {
  const total = Object.values(state.vmState.visitCounts).reduce((sum, count) => sum + count, 0);
  const id = state.vmState.currentNodeId;
  const node = Object.prototype.hasOwnProperty.call(state.vmState.visitCounts, id) ? state.vmState.visitCounts[id] : 0;
  if (limits.max_total_visits && total >= limits.max_total_visits) return { scope: "total", limit: limits.max_total_visits, used: total };
  if (limits.max_node_visits && node >= limits.max_node_visits) return { scope: "node", limit: limits.max_node_visits, used: node };
  return void 0;
}
function raiseBudget(wf, state, value, reason) {
  if (state.finished || state.vmState.status !== "paused" || state.execution.pause?.kind !== "budget") {
    throw new Error("Budget changes require a budget-paused session; failure pauses cannot be cleared this way");
  }
  if (!reason?.trim()) throw new Error("Raising a budget requires --reason");
  const limits = parseBudget(value);
  const previous = effectiveBudget(wf, state);
  for (const key of Object.keys(previous)) {
    if (previous[key] === 0 && limits[key] !== 0 || limits[key] !== 0 && limits[key] < previous[key]) {
      throw new Error("Budget limits may only increase (0 disables a limit)");
    }
  }
  if (budgetExceeded(wf, state, limits)) throw new Error("Increased budget must allow the pending node visit");
  const next = updateSession(state, {
    vmState: { ...state.vmState, status: "running", budgetOverrides: limits },
    execution: { ...state.execution, pause: void 0, decisions: [...state.execution.decisions, {
      nodeId: state.vmState.currentNodeId,
      branch: "raise-budget",
      reason,
      at: (/* @__PURE__ */ new Date()).toISOString(),
      routed: false
    }] }
  });
  return enterNode(wf, next);
}

// src/engine/plan.ts
function derivePlan(wf, state) {
  const reachable = /* @__PURE__ */ new Set();
  const queue = [state.vmState.currentNodeId];
  while (queue.length) {
    const id = queue.pop();
    if (reachable.has(id)) continue;
    reachable.add(id);
    for (const edge of wf.edges) if (edge.from === id) queue.push(edge.to);
  }
  return [...wf.nodes.values()].map((node) => {
    const visits = Object.prototype.hasOwnProperty.call(state.vmState.visitCounts, node.id) ? state.vmState.visitCounts[node.id] : 0;
    const attempts = state.execution.attempts.filter((a) => a.nodeId === node.id);
    const last = attempts.at(-1);
    let status = "todo";
    if (!state.finished && state.vmState.currentNodeId === node.id) {
      status = state.vmState.status === "paused" ? "paused" : "doing";
      if (status === "doing" && (node.inputs ?? []).some((key) => !Object.prototype.hasOwnProperty.call(state.vmState.context, key))) status = "blocked";
    } else if (node.type === "exec" || node.type === "exec-parallel") {
      const relevant = node.type === "exec-parallel" ? Array.from({ length: node.parallelCount ?? 2 }, (_, slot) => attempts.filter((a) => a.parallelSlot === slot).at(-1)) : [last];
      if (relevant.every((a) => a?.sealed && a.status === "completed" && a.acceptance?.verdict === "pass")) status = "done";
      else if (attempts.length) status = "blocked";
    } else if (node.type === "start" && visits > 0 || node.type === "end" && visits > 0 && state.finished || (node.type === "judge" || node.type === "human") && state.execution.decisions.some((d) => d.nodeId === node.id && d.routed !== false && !["stop", "retry"].includes(d.branch))) {
      status = "done";
    }
    if (status === "todo" && (state.finished || !reachable.has(node.id))) status = "skipped";
    return { id: node.id, label: node.label, type: node.type, status, visits };
  });
}

// src/engine/display.ts
var styles = {
  done: { label: "\u2705", fill: "#fef9c3", stroke: "#ca8a04", color: "#713f12" },
  doing: { label: "\u{1F504} \u8FDB\u884C\u4E2D", fill: "#dbeafe", stroke: "#2563eb", color: "#1e3a8a" },
  todo: { label: "\u23F3", fill: "#f1f5f9", stroke: "#64748b", color: "#334155" },
  failed: { label: "\u274C \u5931\u8D25", fill: "#fee2e2", stroke: "#dc2626", color: "#7f1d1d" },
  paused: { label: "\u{1F6A7} \u5DF2\u6682\u505C", fill: "#fee2e2", stroke: "#dc2626", color: "#7f1d1d" },
  blocked: { label: "\u{1F6A7} \u963B\u585E", fill: "#fee2e2", stroke: "#dc2626", color: "#7f1d1d" },
  skipped: { label: "\u23ED\uFE0F \u5DF2\u8DF3\u8FC7", fill: "#f1f5f9", stroke: "#64748b", color: "#334155" }
};
function label(value) {
  return value.replace(/[\r\n\t]/g, " ").replace(
    /[&<>"`#\\|\[\]{}]/g,
    (char) => `#${char.codePointAt(0)};`
  );
}
function deriveFlowDisplay(wf, state) {
  const plan = state ? derivePlan(wf, state) : [...wf.nodes.values()].map((node) => ({
    id: node.id,
    label: node.label,
    type: node.type,
    visits: 0,
    status: "todo"
  }));
  const nodes = plan.map((item) => {
    let status = item.status;
    if (state && status !== "done" && (item.type === "exec" || item.type === "exec-parallel")) {
      const attempts = state.execution.attempts.filter((a) => a.nodeId === item.id);
      const latest = item.type === "exec-parallel" ? Array.from({ length: wf.nodes.get(item.id)?.parallelCount ?? 2 }, (_, slot) => attempts.filter((a) => a.parallelSlot === slot).at(-1)) : [attempts.at(-1)];
      if (latest.some((a) => a?.status === "failed" || a?.acceptance?.verdict === "fail")) status = "failed";
    }
    return { id: item.id, status };
  });
  const aliases = new Map(nodes.map((node, index) => [node.id, `N${index}`]));
  const lines = ["flowchart TD"];
  for (const [index, item] of plan.entries()) {
    const status = nodes[index].status;
    const text = label(`${item.label} \xB7 ${styles[status].label}`);
    const shape = item.type === "judge" || item.type === "human" ? `{"${text}"}` : `["${text}"]`;
    lines.push(`    ${aliases.get(item.id)}${shape}:::dw_${status}`);
  }
  for (const edge of wf.edges) {
    const from = aliases.get(edge.from), to = aliases.get(edge.to);
    if (!from || !to) continue;
    lines.push(edge.label ? `    ${from} -->|"${label(edge.label)}"| ${to}` : `    ${from} --> ${to}`);
  }
  for (const [status, style] of Object.entries(styles)) {
    lines.push(`    classDef dw_${status} fill:${style.fill},stroke:${style.stroke},color:${style.color}`);
  }
  const mermaid = lines.join("\n");
  const legend = "\u56FE\u4F8B\uFF1A\u9EC4\u8272 \u2705 \xB7 \u84DD\u8272 \u{1F504} \u8FDB\u884C\u4E2D \xB7 \u7070\u8272 \u23F3 \xB7 \u7EA2\u8272 \u274C \u5931\u8D25 \xB7 \u7EA2\u8272 \u{1F6A7} \u6682\u505C/\u963B\u585E \xB7 \u7070\u8272 \u23ED\uFE0F \u5DF2\u8DF3\u8FC7";
  const phase = !state ? "not-started" : state.finished ? state.execution.decisions.at(-1)?.branch === "stop" && state.execution.decisions.at(-1)?.nodeId === state.vmState.currentNodeId ? "stopped" : "finished" : state.vmState.status === "paused" ? "paused" : "running";
  const phaseLabel = {
    "not-started": "\u23F3",
    running: "\u8FDB\u884C\u4E2D",
    paused: "\u5DF2\u6682\u505C\uFF08\u672A\u5B8C\u6210\uFF09",
    finished: "\u2705",
    stopped: "\u5DF2\u505C\u6B62\uFF08\u672A\u5B8C\u6210\uFF09"
  }[phase];
  const markdown = `\u6D41\u7A0B\u72B6\u6001\uFF1A${phaseLabel}

\`\`\`mermaid
${mermaid}
\`\`\`

${legend}`;
  return { format: "mermaid", phase, mermaid, legend, markdown, nodes };
}

// src/commands/run.ts
async function runRun(fileOrUrl, opts) {
  try {
    const result = await execute(fileOrUrl, opts);
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      printHuman2(result);
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (opts.json) {
      console.error(JSON.stringify({ error: msg }));
    } else {
      console.error("Error:", msg);
    }
    process.exit(1);
  }
}
async function execute(fileOrUrl, opts) {
  if (opts.budget !== void 0 && (!opts.session || opts.choice !== void 0 || fileOrUrl !== void 0)) {
    throw new Error("--budget requires --session and cannot be combined with a file or --choice");
  }
  if (opts.session) {
    const sessionId = opts.session;
    return withSessionLock(sessionId, () => {
      const state2 = deferSessionWrites(readSession(sessionId));
      const wf2 = parseWorkflowText(state2.flowText);
      const { state: next, result: result2 } = opts.budget !== void 0 ? raiseBudget(wf2, state2, JSON.parse(opts.budget), opts.reason) : opts.choice === void 0 ? advanceSession(wf2, state2) : applyChoice(wf2, state2, opts.choice, opts.reason);
      writeSession(next);
      return { ...result2, plan: derivePlan(wf2, next), display: deriveFlowDisplay(wf2, next) };
    });
  }
  if (!fileOrUrl) {
    throw new Error("Provide a workflow file/URL or --session <id>");
  }
  const flowText = await loadFlowText(fileOrUrl);
  const docResult = validate(flowText);
  if (!docResult.valid) {
    throw new Error(
      `Workflow validation failed:
${docResult.errors.map((e) => "  " + e).join("\n")}`
    );
  }
  const wf = parseWorkflowText(flowText);
  const startNode = [...wf.nodes.values()].find((n) => n.type === "start");
  if (!startNode) throw new Error("Workflow has no :::start node");
  const state = createSession(flowText, startNode.id, void 0, true);
  const { state: s2, result } = startSession(wf, state);
  writeSession(s2);
  return { ...result, plan: derivePlan(wf, s2), display: deriveFlowDisplay(wf, s2) };
}
async function loadFlowText(fileOrUrl) {
  if (/^https?:\/\//i.test(fileOrUrl)) {
    return fetchUrl(fileOrUrl);
  }
  const abs = path4.resolve(fileOrUrl);
  if (!fs6.existsSync(abs)) throw new Error(`File not found: ${abs}`);
  return fs6.readFileSync(abs, "utf-8");
}
function fetchUrl(url) {
  return new Promise((resolve7, reject) => {
    const mod = url.startsWith("https") ? https : http;
    mod.get(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        resolve7(fetchUrl(res.headers.location));
        return;
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} fetching ${url}`));
        return;
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve7(Buffer.concat(chunks).toString("utf-8")));
      res.on("error", reject);
    }).on("error", reject);
  });
}
function printHuman2(r) {
  const cli = 'node "$DW_CLI"';
  if (r.display) console.log(r.display.markdown + "\n");
  console.log(`Session: ${r.sessionId}`);
  console.log(`State:   ${r.stateFile}`);
  console.log(`Output:  ${r.output.type}  node=${r.output.id}`);
  if (r.plan) console.log(`Plan: ${r.plan.map((item) => `${item.id}=${item.status}`).join(", ")}`);
  if (r.output.type === "exec" || r.output.type === "exec-parallel") {
    if (r.output.attemptId) console.log(`Attempt: ${r.output.attemptId}`);
    if (r.output.parallelAttemptIds?.length) {
      console.log(`Parallel attempts: ${r.output.parallelAttemptIds.join(", ")}`);
    }
    if (r.output.thinking) console.log(`Thinking: ${r.output.thinking}`);
    if (r.output.missingInputs?.length) {
      console.warn(`\u26A0 Missing required inputs: ${r.output.missingInputs.join(", ")}`);
    }
    console.log("\n\u2500\u2500 Prompt \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500");
    console.log(r.output.prompt);
    console.log("\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500");
    console.log("\nDeliver via submit, then advance:");
    console.log(`  ${cli} submit --session ${r.sessionId} --attempt <id> --summary "..." \\`);
    console.log(`    --artifact /abs/file.md --verify 'grep:["-c","pattern","/abs/file.md"]' \\`);
    console.log(`    --verdict pass --evidence "..."`);
    console.log(`  ${cli} run --session ${r.sessionId} --json`);
  }
  if (r.output.type === "ask") {
    console.log("Choices:");
    for (const c of r.output.choices ?? []) console.log(`  - ${c}`);
    if (r.output.judge_prompt) {
      console.log("\n\u2500\u2500 Judge prompt \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500");
      console.log(r.output.judge_prompt);
      console.log("\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500");
    }
    console.log(`
Apply choice:`);
    console.log(`  ${cli} run --session ${r.sessionId} --choice "<branch>" --json`);
  }
  if (r.output.type === "paused") {
    console.log(`Budget paused: ${JSON.stringify(r.output.budget)}`);
    console.log(`After the user authorizes increased limits, use --budget '{"max_total_visits":600,"max_node_visits":50}' --reason "...", or --choice stop.`);
  }
  if (r.output.type === "end") {
    console.log("\n\u2713 Workflow finished. Generate the final report:");
    console.log(`  ${cli} view ${r.sessionId}`);
  }
  if (r.output.confirmation) {
    console.log("\nconfirmation=" + JSON.stringify(r.output.confirmation));
  }
}

// src/commands/submit.ts
var fs7 = __toESM(require("fs"));
var path5 = __toESM(require("path"));
function runSubmit(opts) {
  try {
    const result = withSessionLock(opts.session, () => doSubmit(opts));
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      if (result.display) console.log(result.display.markdown + "\n");
      if (result.ok) {
        console.log(`\u2713 Submitted attempt ${opts.attempt}`);
        const vrs = result.verificationResults;
        if (vrs?.length) {
          for (const r of vrs) {
            const mark = r.passed ? "\u2713" : "\u2717";
            console.log(`  ${mark} ${r.command.label}: ${r.passed ? r.stdout.slice(0, 80) : r.failReason}`);
          }
        }
      } else {
        const errs = result.errors;
        console.error(`\u2717 Submit failed: ${errs?.join("; ")}`);
      }
    }
    if (!result.ok) process.exitCode = 1;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (opts.json) console.error(JSON.stringify({ ok: false, error: msg }));
    else console.error("Error:", msg);
    process.exit(1);
  }
}
function doSubmit(opts) {
  const state = deferSessionWrites(readSession(opts.session));
  const attempt = findAttempt(state, opts.attempt);
  if (!attempt || attempt.nodeId !== state.vmState.currentNodeId || attempt.sealed || state.finished || state.vmState.status === "paused") {
    return { ok: false, errors: [`Attempt ${opts.attempt} is not active in session ${opts.session}`] };
  }
  const artifacts = opts.artifact.map((a) => path5.resolve(a));
  const verificationCmds = opts.verify.map(parseVerifyFlag);
  const wf = parseWorkflowText(state.flowText);
  const node = wf.nodes.get(attempt.nodeId);
  if (!node) return { ok: false, errors: [`Unknown node: ${attempt.nodeId}`] };
  const required = node.requiredText;
  const coverage = opts.coverage === void 0 ? void 0 : JSON.parse(opts.coverage);
  let ctx;
  if (opts.context) {
    ctx = JSON.parse(opts.context);
    if (!ctx || typeof ctx !== "object" || Array.isArray(ctx)) {
      return { ok: false, errors: ["--context must be a JSON object"] };
    }
  }
  const verificationResults = [
    ...runVerification(verificationCmds),
    ...opts.verdict === "pass" ? verifyRequiredText(required, artifacts) : [],
    ...opts.verdict === "pass" ? declaredChecks(node) : []
  ];
  const errors = verificationResults.filter((r) => !r.passed).map((r) => `Verification failed: ${r.command.label} \u2014 ${r.failReason}`);
  if (opts.verdict === "fail" && coverage !== void 0) errors.push(...coverageErrors(node, coverage, false));
  if (!opts.summary.trim() || !opts.evidence.trim()) errors.push("Summary and evidence are required");
  if (opts.verdict === "pass") {
    errors.push(...coverageErrors(node, coverage));
    const missing = missingContextKeys(node.outputs, ctx);
    if (missing.length) errors.push(`Missing declared outputs for node ${node.id}: ${missing.join(", ")}`);
    if (!artifacts.length || artifacts.some((a) => !fs7.existsSync(a))) errors.push("Existing artifacts are required");
    if (!required?.length && !verificationCmds.length && !node.checks?.length) errors.push("At least one verification is required");
  }
  if (errors.length) return { ok: false, errors, verificationResults };
  const updated = patchAttempt(state, opts.attempt, {
    handoff: {
      summary: opts.summary,
      artifacts,
      verification: verificationCmds,
      ...ctx ? { context: ctx } : {}
    },
    acceptance: {
      verdict: opts.verdict,
      summary: opts.evidence,
      evidence: opts.evidence,
      ...coverage === void 0 ? {} : { coverage }
    }
  });
  writeSession(updated);
  return { ok: true, attemptId: opts.attempt, verificationResults, display: deriveFlowDisplay(wf, updated) };
}
function parseVerifyFlag(raw) {
  const colonIdx = raw.indexOf(":");
  if (colonIdx === -1) return { check: raw };
  const check = raw.slice(0, colonIdx);
  const rest = raw.slice(colonIdx + 1);
  if (!rest.startsWith("[")) return { check, args: [rest] };
  const match = rest.match(/^(\[(?:\s|,|"(?:\\.|[^"\\])*")*\])(?::(.*))?$/s);
  if (!match) throw new Error("Invalid --verify syntax");
  const args = JSON.parse(match[1]);
  if (match[2] === void 0) return { check, args };
  const { label: label2, expected_exit, expected_min, expected_pattern } = JSON.parse(match[2]);
  if (label2 !== void 0 && typeof label2 !== "string" || expected_pattern !== void 0 && typeof expected_pattern !== "string" || expected_exit !== void 0 && !Number.isInteger(expected_exit) || expected_min !== void 0 && !Number.isFinite(expected_min)) {
    throw new Error("Invalid --verify assertion options");
  }
  return { check, args, label: label2, expected_exit, expected_min, expected_pattern };
}

// src/commands/view.ts
var fs8 = __toESM(require("fs"));
var path6 = __toESM(require("path"));
var os = __toESM(require("os"));
var import_child_process2 = require("child_process");
function runView(target, opts) {
  try {
    performView(target, opts);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (opts.json) console.error(JSON.stringify({ ok: false, error: message }));
    else console.error("Error:", message);
    process.exitCode = 1;
  }
}
function performView(target, opts) {
  const looksLikeSession = /^[0-9a-f]{16}$/.test(target) && !fs8.existsSync(target);
  let html;
  let reportPath;
  let display;
  if (looksLikeSession) {
    const rendered = withSessionLock(target, () => {
      const state = readSession(target);
      const wf = parseWorkflowText(state.flowText);
      const display2 = deriveFlowDisplay(wf, state);
      const dest = path6.resolve(opts.out ?? autoPath(target));
      writeReport(dest, renderSessionReport(state, wf, display2), [
        state.stateFile,
        ...state.execution.attempts.flatMap((a) => a.handoff?.artifacts ?? [])
      ]);
      if (!opts.json) {
        console.log(`Session report: ${dest}`);
        if (state.execution.pause) console.warn(`\u26A0 Session paused: ${state.execution.pause.reason}`);
      }
      return { dest, display: display2 };
    });
    reportPath = rendered.dest;
    display = rendered.display;
  } else {
    const abs = path6.resolve(target);
    if (!fs8.existsSync(abs)) {
      console.error(`File not found: ${abs}`);
      process.exit(1);
    }
    const text = fs8.readFileSync(abs, "utf-8");
    const wf = parseWorkflowText(text);
    display = deriveFlowDisplay(wf);
    html = renderStaticPreview(wf, display);
    const dest = opts.out ?? autoPath(path6.basename(target, ".md") + "-preview");
    reportPath = path6.resolve(dest);
    writeReport(reportPath, html, [abs]);
    if (!opts.json) console.log(`Flow preview: ${reportPath}`);
  }
  if (opts.open) openBrowser(reportPath);
  if (opts.json) {
    console.log(JSON.stringify({ ok: true, reportPath, display }, null, 2));
  } else {
    console.log(display.markdown);
  }
}
function autoPath(base) {
  const dir = path6.join(os.tmpdir(), "dynamic-workflow-reports");
  if (!fs8.existsSync(dir)) fs8.mkdirSync(dir, { recursive: true });
  return path6.join(dir, `${base}.html`);
}
function openBrowser(filePath) {
  const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer.exe" : "xdg-open";
  (0, import_child_process2.spawnSync)(command, [filePath], { stdio: "ignore", timeout: 5e3 });
}
function canonicalPath(value) {
  const absolute = path6.resolve(value);
  try {
    return fs8.realpathSync(absolute);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const parent = path6.dirname(absolute);
    return parent === absolute ? absolute : path6.join(canonicalPath(parent), path6.basename(absolute));
  }
}
function writeReport(dest, html, protectedFiles) {
  const resolved = canonicalPath(dest);
  const stateDir = canonicalPath(sessionsDir());
  const relative2 = path6.relative(stateDir, resolved);
  if (relative2 === "" || !relative2.startsWith(".." + path6.sep) && relative2 !== ".." && !path6.isAbsolute(relative2)) {
    throw new Error("Report destination must be outside the session state directory");
  }
  const destStat = fs8.existsSync(dest) ? fs8.statSync(dest) : void 0;
  for (const file of protectedFiles) {
    let sameInode = false;
    if (destStat && fs8.existsSync(file)) {
      const stat = fs8.statSync(file);
      sameInode = destStat.dev === stat.dev && destStat.ino === stat.ino;
    }
    if (resolved === canonicalPath(file) || sameInode) throw new Error(`Report destination would overwrite a protected workflow, state or artifact: ${file}`);
  }
  const tmpDir = fs8.mkdtempSync(path6.join(path6.dirname(dest), ".dw-report-"));
  try {
    const tmp = path6.join(tmpDir, "report.html");
    fs8.writeFileSync(tmp, html, "utf8");
    fs8.renameSync(tmp, dest);
  } finally {
    fs8.rmSync(tmpDir, { recursive: true, force: true });
  }
}
function renderStaticPreview(wf, display) {
  const title = wf.title ?? "Workflow Preview";
  return page(title, `
    <h1>${esc(title)}</h1>
    <div class="mermaid">${esc(display.mermaid)}</div>
    <p>${esc(display.legend)}</p>
    ${renderNodesTable(wf)}
  `);
}
function renderSessionReport(state, wf, display) {
  const title = wf.title ?? `Session ${state.sessionId}`;
  return page(title, `
    <h1>${esc(title)}</h1>
    <div class="meta">
      ${statusBadge(state)}
      <span class="meta-item">Session: <code>${state.sessionId}</code></span>
      <span class="meta-item">Rev: ${state.revision}</span>
      <span class="meta-item">Created: ${state.createdAt}</span>
      <span class="meta-item">Updated: ${state.updatedAt}</span>
    </div>

    <details open>
      <summary>Flow diagram</summary>
      <p>${esc(display.markdown.split("\n")[0])}</p>
      <div class="mermaid">${esc(display.mermaid)}</div>
      <p>${esc(display.legend)}</p>
    </details>

    ${state.execution.pause ? renderPause(state) : ""}
    ${renderPlan(state, wf)}
    ${renderTimeline(state, wf)}
    ${renderDecisions(state)}
    ${renderFailures(state)}
    ${renderNodesTable(wf)}
  `);
}
function statusBadge(state) {
  const s = state.vmState.status;
  const cls = s === "finished" ? "badge-green" : s === "paused" ? "badge-yellow" : "badge-blue";
  return `<span class="badge ${cls}">${s}</span>`;
}
function renderPause(state) {
  const p = state.execution.pause;
  return `<div class="card pause-card">
    <h3>\u26A0 Session Paused</h3>
    <p><strong>Node:</strong> <code>${esc(p.nodeId)}</code></p>
    <p><strong>Reason:</strong> ${esc(p.reason)}</p>
    <p><strong>Failures:</strong> ${p.failureCount}</p>
    <p><strong>At:</strong> ${p.at}</p>
    <p>${p.kind === "budget" ? "Increase limits with --budget and --reason after user authorization, or use --choice stop." : `After the user chooses, use run --session ${state.sessionId} --choice retry --reason &quot;user instruction&quot;, or --choice stop.`}</p>
  </div>`;
}
function renderPlan(state, wf) {
  const rows = derivePlan(wf, state).map((item) => `<tr><td>${esc(item.label)} (<code>${esc(item.id)}</code>)</td><td>${item.status}</td><td>${item.visits}</td></tr>`).join("");
  return `<div class="section"><h2>Execution Plan</h2><table><thead><tr><th>Node</th><th>Status</th><th>Visits</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function renderTimeline(state, wf) {
  if (state.execution.attempts.length === 0) return "";
  const rows = state.execution.attempts.map((a, i) => renderAttempt(a, i + 1, wf));
  return `<div class="section">
    <h2>Execution History (${state.execution.attempts.length} attempts)</h2>
    ${rows.join("\n")}
  </div>`;
}
function renderAttempt(a, num, wf) {
  const node = wf.nodes.get(a.nodeId);
  const nodeLabel = node ? `${esc(node.label)} (${esc(a.nodeId)})` : esc(a.nodeId);
  const verdict = a.acceptance?.verdict;
  const verdictBadge = verdict && a.sealed ? `<span class="badge ${verdict === "pass" ? "badge-green" : "badge-red"}">${verdict}</span>` : `<span class="badge badge-blue">${verdict ? `draft ${verdict}` : a.status}</span>`;
  const slotBadge = a.parallelSlot !== void 0 ? `<span class="badge badge-gray">slot ${a.parallelSlot}</span>` : "";
  const thinkingBadge = node?.thinking ? `<span class="badge badge-thinking-${node.thinking}">thinking:${node.thinking}</span>` : "";
  const verRows = (a.verificationResults ?? []).map(
    (r) => `<tr class="${r.passed ? "" : "vr-fail"}">
      <td>${esc(r.command.label ?? r.command.check)}</td>
      <td><code>${esc([r.command.check, ...r.command.args ?? []].join(" ").slice(0, 80))}</code></td>
      <td>${r.passed ? "\u2713" : "\u2717 " + esc(r.failReason ?? "")}</td>
      <td><code>${esc(r.stdout.slice(0, 60))}</code></td>
    </tr>`
  ).join("");
  const artList = (a.handoff?.artifacts ?? []).map((p) => {
    const hash = a.artifactHashes?.[p] ? ` <small>[sha256:${a.artifactHashes[p]}]</small>` : "";
    return `<li><code>${esc(p)}</code>${hash}</li>`;
  }).join("");
  return `<div class="card">
    <div class="attempt-header">
      <strong>#${num}</strong>
      <span>${nodeLabel}</span>
      ${verdictBadge}
      ${slotBadge}
      ${thinkingBadge}
      ${a.sealed ? '<span class="badge badge-gray">sealed</span>' : ""}
      <code class="attempt-id">${a.id}</code>
    </div>
    ${a.handoff ? `
      <details>
        <summary>Handoff: ${esc(a.handoff.summary.slice(0, 80))}${a.handoff.summary.length > 80 ? "\u2026" : ""}</summary>
        <p><strong>Summary:</strong> ${esc(a.handoff.summary)}</p>
        ${artList ? `<ul>${artList}</ul>` : ""}
        ${verRows ? `
        <table>
          <thead><tr><th>Label</th><th>Command</th><th>Result</th><th>Output</th></tr></thead>
          <tbody>${verRows}</tbody>
        </table>` : ""}
      </details>` : '<p class="muted">No handoff yet</p>'}
    ${a.acceptance ? `
      <div class="acceptance ${verdict === "pass" ? "pass" : "fail"}">
        <strong>Acceptance (${a.sealed ? verdict : `draft ${verdict}`}):</strong> ${esc(a.acceptance.summary)}<br>
        <em>Evidence:</em> ${esc(a.acceptance.evidence)}
        ${a.acceptance.coverage?.length ? `<ul>${a.acceptance.coverage.map((item) => `<li><strong>${esc(item.id)}:</strong> ${esc(item.evidence)}</li>`).join("")}</ul>` : ""}
      </div>` : ""}
  </div>`;
}
function renderDecisions(state) {
  if (state.execution.decisions.length === 0) return "";
  const rows = state.execution.decisions.map(
    (d) => `<tr>
      <td><code>${esc(d.nodeId)}</code></td>
      <td><strong>${esc(d.branch)}</strong></td>
      <td>${d.reason ? esc(d.reason) : "\u2014"}</td>
      <td>${d.at}</td>
    </tr>`
  ).join("");
  return `<div class="section">
    <h2>Decisions</h2>
    <table><thead><tr><th>Node</th><th>Branch</th><th>Reason</th><th>At</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </div>`;
}
function renderFailures(state) {
  if (state.execution.failures.length === 0) return "";
  const rows = state.execution.failures.map(
    (f) => `<tr>
      <td><code>${esc(f.nodeId)}</code></td>
      <td><code>${esc(f.attemptId)}</code></td>
      <td>${esc(f.reason)}</td>
      <td>${f.at}</td>
    </tr>`
  ).join("");
  return `<div class="section">
    <h2>Failures (${state.execution.failures.length})</h2>
    <table><thead><tr><th>Node</th><th>Attempt</th><th>Reason</th><th>At</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </div>`;
}
function renderNodesTable(wf) {
  const rows = [...wf.nodes.values()].map(
    (n) => `<tr>
      <td><code>${esc(n.id)}</code></td>
      <td>${esc(n.label)}</td>
      <td><span class="badge badge-type-${n.type}">${n.type}</span></td>
      <td>${wf.nodePrompts.has(n.id) ? "\u2713" : "\u2014"}</td>
    </tr>`
  ).join("");
  return `<div class="section">
    <h2>Nodes</h2>
    <table><thead><tr><th>ID</th><th>Label</th><th>Type</th><th>Prompt</th></tr></thead>
    <tbody>${rows}</tbody></table>
  </div>`;
}
function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,sans-serif;max-width:1100px;margin:0 auto;padding:1.5rem 2rem;color:#1a1a1a;background:#fafafa}
  h1{font-size:1.6rem;border-bottom:2px solid #e2e8f0;padding-bottom:.5rem}
  h2{font-size:1.1rem;color:#2d3748;margin-top:1.5rem}
  code{background:#edf2f7;padding:.1em .35em;border-radius:3px;font-size:.9em}
  table{width:100%;border-collapse:collapse;font-size:.9rem;margin:.5rem 0}
  th{background:#edf2f7;text-align:left;padding:.4rem .6rem;font-weight:600}
  td{padding:.35rem .6rem;border-bottom:1px solid #e2e8f0;vertical-align:top}
  details{margin:.5rem 0}
  summary{cursor:pointer;font-weight:500;padding:.3rem 0}
  .meta{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0 1rem;align-items:center}
  .meta-item{font-size:.85rem;color:#666}
  .badge{padding:.15em .55em;border-radius:4px;font-size:.78rem;font-weight:600}
  .badge-blue{background:#bee3f8;color:#1a365d}
  .badge-green{background:#c6f6d5;color:#1a4731}
  .badge-yellow{background:#fefcbf;color:#744210}
  .badge-red{background:#fed7d7;color:#742a2a}
  .badge-gray{background:#e2e8f0;color:#4a5568}
  .badge-type-start{background:#bee3f8;color:#1a365d}
  .badge-type-exec{background:#e9d8fd;color:#44337a}
  .badge-type-judge{background:#fef3c7;color:#78350f}
  .badge-type-human{background:#d1fae5;color:#064e3b}
  .badge-type-end{background:#e2e8f0;color:#1a202c}
  .badge-type-exec-parallel{background:#fbb6ce;color:#702459}
  .badge-thinking-low{background:#e6fffa;color:#234e52}
  .badge-thinking-medium{background:#bee3f8;color:#1a365d}
  .badge-thinking-high{background:#e9d8fd;color:#44337a}
  .vr-fail{background:#fff5f5}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:1rem;margin:.6rem 0}
  .pause-card{border-color:#f6ad55;background:#fffaf0}
  .attempt-header{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-bottom:.5rem}
  .attempt-id{font-size:.78rem;color:#718096;margin-left:auto}
  .acceptance{margin-top:.5rem;padding:.5rem .75rem;border-radius:5px;font-size:.9rem}
  .acceptance.pass{background:#f0fff4;border-left:3px solid #38a169}
  .acceptance.fail{background:#fff5f5;border-left:3px solid #e53e3e}
  .muted{color:#a0aec0;font-style:italic}
  .section{margin-top:1.5rem}
  .mermaid{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:1rem;overflow:auto}
</style>
</head>
<body>
${body}
<script>mermaid.initialize({startOnLoad:true,theme:'neutral',flowchart:{curve:'basis'}});</script>
</body>
</html>`;
}
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// src/commands/status.ts
var fs9 = __toESM(require("fs"));
function runStatus(target, opts) {
  try {
    let display;
    if (/^[0-9a-f]{16}$/.test(target) && !fs9.existsSync(target)) {
      display = withSessionLock(target, () => {
        const state = readSession(target);
        return deriveFlowDisplay(parseWorkflowText(state.flowText), state);
      });
    } else {
      const text = fs9.readFileSync(target, "utf8");
      const result = validate(text);
      if (!result.valid) throw new Error(`Workflow validation failed:
${result.errors.join("\n")}`);
      display = deriveFlowDisplay(parseWorkflowText(text));
    }
    console.log(opts.json ? JSON.stringify({ ok: true, display }, null, 2) : display.markdown);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (opts.json) console.error(JSON.stringify({ ok: false, error: message }));
    else console.error("Error:", message);
    process.exitCode = 1;
  }
}

// src/cli.ts
var program2 = new Command();
program2.name("dynamic-workflow").description("Workflow engine driven by typed Mermaid flowcharts in .md files").version(require_package().version);
program2.command("create").description("Generate a workflow-authoring prompt for an agent").argument("<description>", "the preserved user request / task description").option("--out <path>", "write the authoring prompt to a file").option("--json", "emit JSON output").action((description, opts) => {
  runCreate(description, opts);
});
program2.command("doctor").description("Validate workflow structure; generate a local workflowId if absent").argument("<file>", "path to the workflow .md file").option("--json", "emit JSON diagnostics").action((file, opts) => {
  runDoctor(file, opts);
});
program2.command("run").description("Start a workflow session or advance an existing one").argument("[file]", "workflow .md file or http(s) URL (new session only)").option("--session <id>", "session ID to advance").option("--choice <branch>", "apply a branch choice at a judge/human/pause gate").option("--reason <reason>", "reason for a branch choice").option("--budget <json>", "raise limits of a budget-paused session; requires --reason").option("--json", "emit JSON output").action(async (file, opts) => {
  if (opts.session && file) {
    console.error("Provide either a workflow file or --session, not both");
    process.exit(1);
  }
  await runRun(file, opts);
});
program2.command("status").description("Print a read-only Mermaid status diagram for verbatim display").argument("<target>", "workflow .md file (before execution) or session ID").option("--json", "emit JSON with display.markdown and display.mermaid").action((target, opts) => runStatus(target, opts));
program2.command("submit").description("Deliver handoff + acceptance for an exec attempt (agent never edits JSON directly)").requiredOption("--session <id>", "session ID").requiredOption("--attempt <id>", "attempt ID from the run output").requiredOption("--summary <text>", "what was done").option("--artifact <path>", "absolute path to an output artifact (repeatable)", collect, []).option(
  "--verify <spec>",
  `verification command: "cmd:args_json[:opts_json]"  e.g. 'grep:["-c","## h2","/f.md"]:{"expected_min":1}'  (repeatable)`,
  collect,
  []
).requiredOption("--verdict <pass|fail>", "acceptance verdict").requiredOption("--evidence <text>", "independent evaluation evidence").option("--context <json>", "output context keys as JSON object").option("--coverage <json>", 'acceptance coverage array: [{"id":"a1","evidence":"..."}]').option("--json", "emit JSON output").action((opts) => {
  if (!["pass", "fail"].includes(opts.verdict)) {
    console.error('--verdict must be "pass" or "fail"');
    process.exit(1);
  }
  runSubmit(opts);
});
program2.command("view").description("Generate an HTML flow preview or session report").argument("<target>", "workflow .md file or session ID").option("--out <path>", "write report to a specific path").option("--open", "open the report in the default browser").option("--json", "emit JSON output").action((target, opts) => {
  runView(target, opts);
});
program2.parse(process.argv);
function collect(val, prev) {
  return [...prev, val];
}
