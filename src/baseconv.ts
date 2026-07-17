import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { convertInteger, type FormatOptions } from './convert.ts';

const HELP = [
  'Usage: baseconv <value> --from <base> --to <base> [options]',
  '',
  'Options:',
  '  -f, --from <base>   input base, 2-36 (default: 10)',
  '  -t, --to <base>     output base, 2-36 (default: 10)',
  '  -g, --group <size>  group output every N characters (default: 4)',
  '      --no-group      disable grouped output',
  '  -u, --upper         uppercase output digits',
  '      --pad <width>   left-pad the converted digits',
  '  -h, --help          show this help',
  '',
  'Examples:',
  '  baseconv 255 --from 10 --to 16',
  '  baseconv 1010_1010 --from 2 --to 16 --no-group',
  '  baseconv -255 --from 10 --to 2 --group 8',
].join('\n');

function parseBase(raw: string | boolean | undefined, name: string): number {
  if (typeof raw !== 'string') throw new Error(name + ' needs a value');
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 2 || value > 36) {
    throw new Error(name + ' must be an integer from 2 to 36');
  }
  return value;
}

function parseCount(raw: string | boolean | undefined, name: string): number {
  if (raw === undefined) return 0;
  if (typeof raw !== 'string') throw new Error(name + ' needs a value');
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(name + ' must be a non-negative integer');
  }
  return value;
}

export function run(argv: string[]): number {
  try {
    const args = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        from: { type: 'string', short: 'f', default: '10' },
        to: { type: 'string', short: 't', default: '10' },
        group: { type: 'string', short: 'g', default: '4' },
        'no-group': { type: 'boolean', default: false },
        upper: { type: 'boolean', short: 'u', default: false },
        pad: { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });

    if (args.values.help === true) {
      console.log(HELP);
      return 0;
    }
    if (args.positionals.length !== 1) {
      console.error('error: expected exactly one value');
      return 2;
    }

    const fromBase = parseBase(args.values.from, '--from');
    const toBase = parseBase(args.values.to, '--to');
    const groupSize = args.values['no-group'] === true ? 0 : parseCount(args.values.group, '--group');
    const pad = parseCount(args.values.pad, '--pad');
    const options: FormatOptions = { groupSize, upperCase: args.values.upper === true };
    if (pad > 0) options.pad = pad;

    const result = convertInteger(args.positionals[0], fromBase, toBase, options);
    if (!result.ok) {
      console.error('error: ' + result.error);
      return 2;
    }
    console.log(result.text);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('error: ' + message);
    return 2;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
