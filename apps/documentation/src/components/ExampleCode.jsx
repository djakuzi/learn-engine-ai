import React from 'react';
import CodeBlock from '@theme/CodeBlock';
import sources from '../generated/example-sources.json';

export default function ExampleCode({ name }) {
  if (!(name in sources)) throw new Error('Unknown example: ' + name);
  return <CodeBlock language="js" title={name + '.mjs'}>{sources[name]}</CodeBlock>;
}
