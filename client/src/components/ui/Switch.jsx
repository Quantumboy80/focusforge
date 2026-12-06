import * as SwitchPrimitive from '@radix-ui/react-switch';

function Switch({ className = '', ...props }) {
  return (
    <SwitchPrimitive.Root
      className={`ui-switch ${className}`.trim()}
      {...props}
    >
      <SwitchPrimitive.Thumb className="ui-switch-thumb" />
    </SwitchPrimitive.Root>
  );
}

export default Switch;
