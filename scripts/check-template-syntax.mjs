import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const syntax = [
  ['binding', 'attribute interpolation', /\balt="[^"]*\{\{[^"]+\}\}[^"]*"/],
  ['binding', 'native property input', /<option\s+\[value\]="[^"]+"/],
  ['binding', 'component input', /<app-task-detail\s+\[task\]="[^"]+"/],
  [
    'binding',
    'directive input',
    /<ng-template\s+appSchedulingGaps\s+\[appSchedulingGapsFrom\]="[^"]+"/,
  ],
  ['binding', 'attribute binding', /\[attr\.aria-selected\]="[^"]+"/],
  ['binding', 'ARIA property binding', /\[aria-label\]="[^"]+"/],
  ['binding', 'individual class binding', /\[class\.rounded-t\]="[^"]+"/],
  [
    'binding',
    'string class binding',
    /\[class\]="\s*change\s*>\s*4\s*\?\s*'[^']+'\s*:\s*'[^']+'\s*"/,
  ],
  [
    'binding',
    'class array literal with ternary',
    /\[class\]="\s*\[\s*'[^']+',\s*[^"]+\?\s*'[^']+'\s*:\s*'[^']+'/,
  ],
  ['binding', 'class object literal', /\[class\]="\s*\{\s*'[^']+':/],
  [
    'binding',
    'static class, class map, and class toggle on one element',
    /<li\b(?=(?:[^<>"']|"[^"]*"|'[^']*')*\sclass=")(?=(?:[^<>"']|"[^"]*"|'[^']*')*\s\[class\]=")(?:[^<>"']|"[^"]*"|'[^']*')*\s\[class\.[\w-]+\]="/,
  ],
  ['binding', 'long static utility list', /\bclass="[^"\n]{101,}"/],
  ['binding', 'class map with variant key', /\[class\]="\s*\{[^"]*'md:[\w-]+':/],
  ['binding', 'class map with slash key', /\[class\]="\s*\{[^"]*'bg-red-500\/10':/],
  ['binding', 'individual variant class binding', /\[class\.md:flex\]="[^"]+"/],
  ['binding', 'individual slash class binding', /\[class\.bg-red-500\/10\]="[^"]+"/],
  ['binding', 'arbitrary width utility', /\bclass="[^"]*\bw-\[calc\(100%-2rem\)\]/],
  ['binding', 'arbitrary grid utility', /\bclass="[^"]*\bgrid-cols-\[max-content_1fr\]/],
  ['binding', 'individual style binding', /\[style\.border-left-style\]/],
  ['binding', 'individual style with unit', /\[style\.border-bottom-width\.px\]/],
  ['binding', 'string style binding', /\[style\]="\s*'accent-color: '/],
  [
    'binding',
    'style object with quoted key alongside utilities',
    /<article\s+class="[^"]+"\s+\[style\]="\s*\{\s*'border-top-color':/,
  ],
  ['binding', 'hidden property', /\[hidden\]="[^"]+"/],
  ['binding', 'option value inside for', /@for\s*\([^{}]+\)\s*\{\s*<option\s+\[value\]/],

  ['events', 'event handler call', /\(click\)="changeStatus\('[^']+'\)"/],
  ['events', 'bare event argument', /\(selected\)="selectTask\(\$event\)"/],
  ['events', 'Enter key modifier', /\(keyup\.enter\)="[^"]+"/],
  ['events', 'combined key modifiers', /\(keyup\.shift\.enter\)="[^"]+"/],
  ['events', 'physical key matching with modifiers', /\(keydown\.code\.alt\.shift\.keyX\)="[^"]+"/],
  ['events', 'assignment statement', /\(click\)="showCreate\s*=\s*!showCreate"/],
  ['events', 'multiple statements', /\(keydown\.code[^"]+="[^"]+;\s*createTask\.focusTitle\(\)"/],
  ['events', 'increment statement', /\(click\)="page\.limit\+\+"/],
  ['events', 'decrement statement', /\(click\)="page\.limit--"/],
  [
    'events',
    'compound assignment statement',
    /\(click\)="page\.limit\s*\+=\s*thread\.length\s*-\s*limit"/,
  ],
  ['events', 'prefix increment statement', /\(click\)="\+\+scratch\.hours"/],
  ['events', 'prefix decrement statement', /\(click\)="--scratch\.hours"/],
  ['events', 'subtraction assignment', /\(click\)="scratch\.hours\s*-=\s*operand"/],
  ['events', 'multiplication assignment', /\(click\)="scratch\.hours\s*\*=\s*operand"/],
  ['events', 'division assignment', /\(click\)="scratch\.hours\s*\/=\s*operand"/],
  ['events', 'remainder assignment', /\(click\)="scratch\.hours\s*%=\s*operand"/],
  ['events', 'exponentiation assignment', /\(click\)="scratch\.hours\s*\*\*=\s*operand"/],
  ['events', 'logical and assignment', /\(keydown\.escape\)="showCreate\s*&&=\s*false/],
  ['events', 'logical or assignment', /\(keydown\.code[^"]+="showCreate\s*\|\|=\s*true/],
  ['events', 'nullish coalescing assignment', /\(click\)="calc\.session\s*\?\?=\s*\{/],
  ['events', 'false-returning handler', /\(click\)="focusTaskList\(taskList\)"/],
  ['events', 'component model two-way binding', /\[\(status\)\]="status"/],
  ['events', 'model directive two-way binding', /\[\(ngModel\)\]="draft"/],
  ['events', 'component output', /\(selected\)="selectTask\(\$event\)"/],
  ['events', 'form submission output', /\(ngSubmit\)="post\(commentForm\)"/],
  ['events', 'leave event with callback argument', /\(animate\.leave\)="fadeIndicator\(\$event\)"/],

  ['variables', 'let with pipe', /@let\s+\w+\s*=\s*[^;\n]+\|\s*\w+/],
  ['variables', 'let with object literal', /@let\s+\w+\s*=\s*\{\s*[^;]*\w+:\s*[^;]+?\};/],
  ['variables', 'multiline let expression', /@let\s+\w+\s*=\s*\n\s*\{[^;]+?\};/],
  ['variables', 'let scoped inside an element', /<dd\b[^>]*>\s*@let\b/],
  ['variables', 'let scoped inside an if block', /@if\s*\(delta\s*!=\s*0\)\s*\{\s*@let\b/],
  ['variables', 'reference on a native element', /<input\s+#taskTitle\b/],
  ['variables', 'reference on a component', /<app-task-create\s+#createTask\b/],
  ['variables', 'reference exported by directive', /#commentForm="ngForm"/],
  ['variables', 'reference used in expression', /="taskTitle\.form\?\.requestSubmit\(\)"/],
  [
    'variables',
    'reference used as defer trigger target',
    /@defer\s*\(\s*on interaction\(activityToggle\)/,
  ],

  [
    'control-flow',
    'if/else if/else chain',
    /@if\s*\(task\.status === 'done'\)\s*\{[^{}]*\}\s*@else if\b[\s\S]*?\}\s*@else\s*\{/,
  ],
  ['control-flow', 'if result alias', /@if\s*\(selected\(\);\s*as task\)/],
  [
    'control-flow',
    'async pipe with if alias',
    /@if\s*\(offlineMessage\$\s*\|\s*async;\s*as message\)/,
  ],
  ['control-flow', 'for with index tracking', /@for\s*\([^;]+;\s*track \$index\s*\)/],
  ['control-flow', 'for tracked by method call', /@for\s*\([^;]+;\s*track taskKey\(task\)/],
  [
    'control-flow',
    'all six for context variables',
    /@for\s*\([^;]+;[^;]+;\s*let i = \$index,\s*first = \$first,\s*last = \$last,\s*even = \$even,\s*odd = \$odd,\s*count = \$count\s*\)/,
  ],
  [
    'control-flow',
    'nested for reading outer alias',
    /@for\s*\(\s*task of tasks\(\);[\s\S]*?let i = \$index[\s\S]*?@for\s*\(tag of [^)]+\)\s*\{[\s\S]*?\[attr\.id\]="[^"]+\+\s*i\s*\+[^"]+\$index"/,
  ],
  ['control-flow', 'empty for block', /@empty\s*\{\s*<li\b/],
  ['control-flow', 'switch on a member expression', /@switch\s*\(task\.status\)/],
  [
    'control-flow',
    'consecutive cases sharing a body',
    /@case\s*\('todo'\)\s*@case\s*\('doing'\)\s*\{/,
  ],
  ['control-flow', 'empty case body', /@case\s*\('done'\)\s*\{\s*\}/],
  ['control-flow', 'exhaustive default never', /@default\s+never;/],

  ['defer', 'bare defer', /@defer\s*\{/],
  ['defer', 'placeholder block', /@placeholder(?:\s*\([^)]*\))?\s*\{/],
  ['defer', 'placeholder with minimum duration', /@placeholder\s*\(minimum \d+(?:ms|s)\)/],
  [
    'defer',
    'loading after and minimum durations',
    /@loading\s*\(after \d+(?:ms|s);\s*minimum \d+(?:ms|s)\)/,
  ],
  [
    'defer',
    'defer error block',
    /\}\s*@error\s*\{\s*<p role="alert">The (?:discussion|planning editor)/,
  ],
  ['defer', 'on idle', /@defer\s*\(\s*on idle\s*\)/],
  ['defer', 'on idle with timeout', /@defer\s*\(\s*on idle\(500\)\s*[;)]/],
  ['defer', 'on viewport', /@defer\s*\(\s*on viewport\s*[;)][^{}]*\{/],
  ['defer', 'on viewport with a reference', /@defer\s*\(\s*on viewport\(planningStatus\)\s*\)/],
  [
    'defer',
    'multiline viewport options with trigger and rootMargin',
    /@defer\s*\(\s*on viewport\(\{\s*\n\s*trigger:\s*planningStatus,\s*\n\s*rootMargin:\s*'100px',/,
  ],
  ['defer', 'viewport scroll margin', /on viewport\(\{[^}]*\bscrollMargin:\s*'50px'/],
  ['defer', 'viewport threshold', /on viewport\(\{[^}]*\bthreshold:\s*0\.5/],
  ['defer', 'on interaction', /@defer\s*\(\s*on interaction\s*\)/],
  ['defer', 'on interaction with a reference', /\bon interaction\(activityToggle\)/],
  ['defer', 'on hover', /@defer\s*\(\s*on hover\s*;/],
  ['defer', 'on hover with a reference', /\bon hover\(activityToggle\)/],
  ['defer', 'on immediate', /@defer\s*\(\s*on immediate\s*[;)]/],
  ['defer', 'on timer', /\bon timer\(500ms\)/],
  ['defer', 'when expression', /@defer\s*\(\s*when showAdvice\s*[;)]/],
  ['defer', 'prefetch on trigger', /\bprefetch on idle\s*[;)]/],
  ['defer', 'prefetch on idle with timeout', /\bprefetch on idle\(500\)\s*[;)]/],
  ['defer', 'prefetch on hover', /\bprefetch on hover\(planning\)/],
  ['defer', 'prefetch when expression', /\bprefetch when task\.priority === 'high'/],
  ['defer', 'hydrate on trigger', /\bhydrate on interaction\s*;/],
  ['defer', 'hydrate on idle', /\bhydrate on idle\s*[;)]/],
  ['defer', 'hydrate on viewport', /\bhydrate on viewport\s*[;)]/],
  ['defer', 'hydrate on hover', /\bhydrate on hover\s*[;)]/],
  ['defer', 'hydrate on immediate', /\bhydrate on immediate\s*[;)]/],
  ['defer', 'hydrate on timer', /\bhydrate on timer\(500ms\)/],
  ['defer', 'hydrate when expression', /\bhydrate when activity\.open/],
  ['defer', 'hydrate never', /\bhydrate never\s*\)/],

  [
    'boundary',
    'boundary with an unconditional error block',
    /@boundary\s*\{[\s\S]*?\}\s*@error\s*\{\s*<p role="alert">\s*Could not copy the title\./,
  ],
  ['boundary', 'implicit error message', /\{\{[^}]*\$error\.message[^}]*\}\}/],
  ['boundary', 'implicit reset', /\(click\)="[^"]*;\s*\$reset\(\)"/],
  [
    'boundary',
    'conditional error alias and reset alias',
    /@error\s*\(let err;\s*reset\s*=\s*\$reset;\s*when isClipboardDenied\(err\)\)/,
  ],
  [
    'boundary',
    'multiple error blocks',
    /@boundary\s*\{[\s\S]*?\}\s*@error\s*\(let err;[^\n]+\)\s*\{[\s\S]*?\}\s*@error\s*\{/,
  ],

  ['expressions', 'number literal', /@let days\s*=\s*estimate\s*\/\s*8;/],
  ['expressions', 'boolean literal', /\(keydown\.code[^"]+="showCreate\s*\|\|=\s*true\b/],
  ['expressions', 'null literal', /\[style\]="\s*\{[^"]+:\s*null\s*\}/],
  ['expressions', 'undefined literal', /@let due\s*=\s*task\.dueDate\s*\?\?\s*undefined;/],
  ['expressions', 'array literal', /@let options\s*=\s*\[all,\s*\.\.\.workflowStatuses\];/],
  ['expressions', 'regular expression literal', /!\/\\S\/\.test\(/],
  ['expressions', 'template literal', /\[aria-label\]="\x60Tag \$\{i \+ 1\}\x60"/],
  ['expressions', 'tagged template literal', /\[aria-label\]="accessibleLabel\x60[^"]+\x60"/],
  ['expressions', 'any escape hatch', /\$any\(\$event\.target\)/],
  ['expressions', 'subtraction', /@let delta\s*=\s*estimate\s*-\s*task\(\)\.estimateHours;/],
  ['expressions', 'division', /@let days\s*=\s*estimate\s*\/\s*8;/],
  ['expressions', 'remainder', /@if\s*\(estimate\s*%\s*0\.25\b/],
  ['expressions', 'exponentiation', /\[title\]="[^"]*scratch\.hours\s*\*\*\s*operand/],
  ['expressions', 'nested ternary', /\?\s*'[^']+'\s*:\s*\(?\s*[^?"{}]+\?\s*'[^']+'\s*:\s*'[^']+'/],
  ['expressions', 'logical and', /@if\s*\(estimate\s*>=\s*0\s*&&/],
  ['expressions', 'logical or', /task\.dueDate\s*==\s*null\s*\|\|\s*task\.assignee/],
  ['expressions', 'logical not', /\[hidden\]="!showCreate"/],
  ['expressions', 'less than', /delta\s*<\s*0/],
  ['expressions', 'less than or equal', /estimate\s*<=\s*maxHours/],
  ['expressions', 'greater than', /task\.estimateHours\s*>\s*0/],
  ['expressions', 'greater than or equal', /estimate\s*>=\s*maxHours/],
  ['expressions', 'loose equality', /task\.dueDate\s*==\s*null/],
  ['expressions', 'strict equality', /task\.priority\s*===\s*'high'/],
  ['expressions', 'loose inequality', /delta\s*!=\s*0/],
  ['expressions', 'strict inequality', /estimate\s*%\s*0\.25\s*!==\s*0/],
  ['expressions', 'unary negation', /\?\s*-delta\s*:\s*delta/],
  ['expressions', 'unary plus', /@let operand\s*=\s*\+calc\.operand;/],
  [
    'expressions',
    'bare nullish coalescing interpolation',
    /\{\{\s*assigneeName\s*\?\?\s*'Unassigned'\s*\}\}/,
  ],
  ['expressions', 'quoted property accessor', /labels\['title'\]/],
  ['expressions', 'typeof', /typeof \$error\.cause\s*===\s*'string'/],
  ['expressions', 'void', /\(click\)="void\s+\(showAdvice\s*=\s*!planning\.open\)"/],
  ['expressions', 'in', /@if\s*\('title'\s+in\s+priorityInputs\)/],
  ['expressions', 'instanceof', /\{\{\s*due instanceof dateType/],
  ['expressions', 'object spread', /@let labels\s*=\s*\{\s*\.\.\.statusLabels/],
  ['expressions', 'array spread', /\[all,\s*\.\.\.workflowStatuses\]/],
  ['expressions', 'spread in call arguments', /\bjoinTags\(\.\.\.task\.tags\)/],
  ['expressions', 'arrow argument to method', /tasks\(\)\.filter\(\(?task\)?\s*=>/],
  ['expressions', 'arrow argument to pipe', /\|\s*countTasks:\s*\(?task\)?\s*=>/],
  ['expressions', 'optional chaining', /task\.assignee\?\.name/],
  ['expressions', 'non-null assertion', /task\.assignee!\.name/],
  ['expressions', 'method call', /\{\{[^}]*joinTags\(/],
  ['expressions', 'pipe in a parenthesized ternary branch', /\?\s*\(due\s*\|\s*date:[^)]+\)\s*:/],

  ['pipes', 'no arguments', /\|\s*uppercase\s*\}\}/],
  ['pipes', 'one argument', /\|\s*number:\s*'1\.0-1'\s*\}\}/],
  ['pipes', 'multiple arguments', /\|\s*currency:\s*'JPY'\s*:\s*'symbol'\s*:\s*'1\.0-0'/],
  ['pipes', 'chained pipes', /\|\s*date:\s*'[^']+'\s*\|\s*uppercase/],
  ['pipes', 'pipe in let', /@let finished\s*=\s*tasks\(\)\s*\|\s*countTasks/],
  ['pipes', 'pipe in property binding', /\[title\]="labels\[task\.status\]\s*\|\s*uppercase"/],
  ['pipes', 'pipe in if header', /@if\s*\(offlineMessage\$\s*\|\s*async;/],
  ['pipes', 'pipe in for header', /@for\s*\(tag of task\.tags\s*\|\s*slice:/],
  ['pipes', 'pipe in switch header', /@switch\s*\(urgency\s*\|\s*lowercase\)/],
  ['pipes', 'pipe inside ICU case', /\bfew\s*\{\s*\{\{\s*total\s*\|\s*number\s*\}\}/],

  [
    'templates',
    'named template context parameter',
    /<ng-template\s+#priorityBadge\s+let-items\s+let-priority="priority"/,
  ],
  [
    'templates',
    'structural directive on ng-template',
    /<ng-template\s+appSchedulingGaps\s+\[appSchedulingGapsFrom\]/,
  ],
  ['templates', 'ng-container grouping', /<ng-container\s+\*appSchedulingGaps="task as gaps">/],
  ['templates', 'implicit template context parameter', /<ng-template\b[^>]*\slet-items(?=\s|>)/],
  [
    'templates',
    'template outlet injector binding',
    /\[ngTemplateOutletInjector\]="detailInjector"/,
  ],
  [
    'templates',
    'non-bindable interpolation text',
    /\bngNonBindable>[^}]*\{\{\s*task\.title\s*\}\}/,
  ],
  [
    'templates',
    'template outlet microsyntax with context',
    /\*ngTemplateOutlet="[^"]*;\s*context:\s*\{/,
  ],
  [
    'templates',
    'template outlet microsyntax with injector',
    /\*ngTemplateOutlet="[^"]*;\s*injector:\s*badgeInjector/,
  ],
  [
    'templates',
    'explicit template outlet and context bindings',
    /\[ngTemplateOutlet\]="planLabel"\s+\[ngTemplateOutletContext\]=/,
  ],
  ['templates', 'component outlet binding', /\[ngComponentOutlet\]="planningNote"/],
  [
    'templates',
    'component outlet microsyntax with inputs',
    /\*ngComponentOutlet="priorityNote;\s*inputs:\s*priorityInputs"/,
  ],
  [
    'templates',
    'structural microsyntax with of, index alias and trackBy',
    /<p\s+\*appCommentPreview="let comment of [^"]+;\s*index as i;\s*trackBy:\s*commentKey;/,
  ],
  [
    'templates',
    'structural microsyntax with from',
    /<p\s+\*appSchedulingGaps="let gaps;\s*from:\s*task"/,
  ],
  [
    'templates',
    'structural microsyntax with expression alias',
    /\*appSchedulingGaps="task as gaps"/,
  ],
  ['templates', 'preserved space entity', /&ngsp;/],

  ['content', 'unselected projection slot', /<ng-content\s*\/>/],
  ['content', 'tag-selected projection slot', /<ng-content\s+select="dl"\s*\/>/],
  ['content', 'attribute-selected projection slot', /<ng-content\s+select="\[panel-actions\]"/],
  ['content', 'class-selected projection slot', /<ng-content\s+select="\.panel-footer"/],
  ['content', 'projection fallback children', /<ng-content\s+select="h2">\s*<h2\b/],
  ['content', 'projection selector override', /\bngProjectAs="\.panel-footer"/],
  ['content', 'component with projected children', /<app-task-panel>\s*<h2\b/],
  ['content', 'non-self-closing custom element', /<app-task-detail\b[^>]*><\/app-task-detail>/],

  ['i18n', 'bare i18n marker', /<h1\b[^>]*\si18n>/],
  ['i18n', 'description metadata', /\bi18n="Heading for task estimates"/],
  [
    'i18n',
    'meaning, description, and custom ID',
    /\bi18n="task discussion\|[^"]+@@taskDiscussion"/,
  ],
  ['i18n', 'custom ID alone', /\bi18n="@@selectTask"/],
  ['i18n', 'translated title', /\bi18n-title(?=\s|>)/],
  [
    'i18n',
    'translated attribute with metadata',
    /\bi18n-placeholder="task draft\|[^"]+@@taskTitleHint"/,
  ],
  ['i18n', 'translated ng-container', /<ng-container\s+i18n>/],
  [
    'i18n',
    'i18n marker alongside ARIA attribute binding',
    /<p\s+class="[^"]+"\s+\[attr\.aria-label\]="[^"]+"\s+i18n>/,
  ],
  [
    'i18n',
    'named interpolation placeholder',
    /\{\{\s*task\.title\s*\/\/i18n\(ph="taskTitle"\)\s*\}\}/,
  ],
  [
    'i18n',
    'plural ICU with all categories and exact zero',
    /\{total,\s*plural,\s*=0\s*\{[^}]+\}\s*=1\s*\{[^}]+\}\s*=2\s*\{[^}]+\}\s*zero\s*\{[^}]+\}\s*one\s*\{[^}]+\}\s*two\s*\{[^}]+\}\s*few\s*\{[\s\S]+?\bmany\s*\{[\s\S]+?\bother\s*\{/,
  ],
  ['i18n', 'plural ICU exact one', /\{total,\s*plural,\s*=0\s*\{[^}]*\}\s*=1\s*\{/],
  [
    'i18n',
    'plural ICU exact two',
    /\{total,\s*plural,\s*=0\s*\{[^}]*\}\s*=1\s*\{[^}]*\}\s*=2\s*\{/,
  ],
  ['i18n', 'select ICU', /\{urgency,\s*select,\s*HIGH\s*\{/],
  ['i18n', 'nested ICU', /\{urgency,\s*select,\s*HIGH\s*\{\s*\{remaining,\s*plural,/],
  [
    'i18n',
    'interpolation in an ICU case',
    /\bother\s*\{The board includes urgent work\.\s*\{\{\s*remaining\s*\}\}/,
  ],
  [
    'i18n',
    'external translated ICU template',
    /<p\s+class="[^"]+"\s+\[attr\.aria-label\]="[^"]+"\s+i18n>\s*\{total,\s*plural,/,
  ],

  [
    'animations',
    'static enter with arbitrary Tailwind animation utility',
    /\banimate\.enter="motion-safe:animate-\[task-in_[^"]+\]"/,
  ],
  ['animations', 'bound enter animation', /\[animate\.enter\]="[^"]+"/],
  [
    'animations',
    'static leave with arbitrary Tailwind animation utility',
    /\banimate\.leave="motion-safe:animate-\[task-out_[^"]+\]"/,
  ],
  ['animations', 'bound leave animation', /\[animate\.leave\]="rowLeave"/],
  ['animations', 'enter class array', /\[animate\.enter\]="\s*\[rowEnter,\s*'[^']+'\s*\]"/],
  ['animations', 'enter callback', /\(animate\.enter\)="revealIndicator\(\$event\)"/],
  ['animations', 'leave callback', /\(animate\.leave\)="fadeIndicator\(\$event\)"/],

  ['forms', 'Signal Forms root', /<form\s+[^>]*\[formRoot\]="taskForm"/],
  ['forms', 'Signal Forms field', /\[formField\]="taskForm\.\w+"/],
  ['forms', 'template-driven two-way input', /\[\(ngModel\)\]="draft"/],
  ['forms', 'template-driven form export', /#commentForm="ngForm"/],
  ['forms', 'template-driven control export', /#messageModel="ngModel"/],
  ['forms', 'template-driven submit handler', /\(ngSubmit\)="post\(commentForm\)"/],
  ['forms', 'reactive form group binding', /\[formGroup\]="plan\(\)"/],
  ['forms', 'reactive named control', /\bformControlName="hours"/],
  ['forms', 'reactive nested group', /\bformGroupName="effort"/],
  ['forms', 'reactive named array', /\bformArrayName="tags"/],
  ['forms', 'reactive indexed control', /\[formControlName\]="i"/],
].map(([group, form, pattern]) => ({ group, form, pattern }));

function* appFiles(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      yield* appFiles(path);
    } else if (entry.isFile() && /\.(html|ts)$/.test(entry.name)) {
      yield path;
    }
  }
}

function* templatesIn(path) {
  const source = readFileSync(path, 'utf8');
  if (path.endsWith('.html')) {
    yield { source, offset: 0, html: source };
    return;
  }

  // Angular inline templates are JavaScript string literals. Keep the original
  // source offsets so reports point to the file, including multiline literals.
  const inline =
    /^\s*template:\s*(\x60(?:\\[\s\S]|[^\\\x60])*\x60|'(?:\\[\s\S]|[^\\'\r\n])*'|"(?:\\[\s\S]|[^\\"\r\n])*")/gm;
  for (const match of source.matchAll(inline)) {
    const literal = match[1];
    const offset = match.index + match[0].length - literal.length + 1;
    yield { source, offset, html: literal.slice(1, -1) };
  }
}

const templates = [...appFiles(join(root, 'src/app'))].flatMap((path) =>
  [...templatesIn(path)].map(({ source, offset, html }) => ({
    path: relative(root, path),
    source,
    offset,
    html: html.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\r\n]/g, ' ')),
  })),
);

let previousGroup;
const missing = [];
for (const { group, form, pattern } of syntax) {
  if (group !== previousGroup) {
    console.log('\n' + group);
    previousGroup = group;
  }

  let location;
  for (const template of templates) {
    const match = pattern.exec(template.html);
    if (match) {
      const line = template.source.slice(0, template.offset + match.index).split('\n').length;
      location = template.path + ':' + line;
      break;
    }
  }

  console.log('  ' + form + '  ' + (location ?? 'MISSING'));
  if (!location) missing.push(group + ' / ' + form);
}

if (missing.length) {
  console.error(
    '\nMissing ' + missing.length + ' of ' + syntax.length + ' forms:\n  ' + missing.join('\n  '),
  );
  process.exitCode = 1;
} else {
  console.log('\nCovered all ' + syntax.length + ' template forms.');
}
