import { forwardRef } from "react";
import { Choice, type ChoiceProps } from "../utils/choice.js";

export type CheckboxProps = ChoiceProps;

/**
 * A labelled checkbox row: a native `<input type="checkbox">` in a row at least 44px tall, in the
 * accent colour, with an optional hint under the label. Native props (`checked`, `defaultChecked`,
 * `onChange`, `name`, `required`, `disabled`…) and the ref go to the input. Works in Server
 * Components when it gets no event handlers.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(props, ref) {
  return <Choice {...props} ref={ref} type="checkbox" />;
});
