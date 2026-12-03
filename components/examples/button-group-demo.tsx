import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonToolbar } from '@/components/ui/button-group';

export function ButtonGroupDefault() {
  return (
    <ButtonGroup>
      <Button variant='outline'>Left</Button>
      <Button variant='outline'>Middle</Button>
      <Button variant='outline'>Right</Button>
    </ButtonGroup>
  );
}

export function ButtonGroupThemes() {
  return (
    <div className='flex flex-col gap-4'>
      <ButtonGroup>
        <Button>Left</Button>
        <Button>Middle</Button>
        <Button>Right</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button color='danger'>Left</Button>
        <Button color='danger'>Middle</Button>
        <Button color='danger'>Right</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant='outline'>Left</Button>
        <Button variant='outline'>Middle</Button>
        <Button variant='outline'>Right</Button>
      </ButtonGroup>
    </div>
  );
}

export function ButtonGroupVertical() {
  return (
    <ButtonGroup orientation='vertical'>
      <Button variant='outline'>Top</Button>
      <Button variant='outline'>Middle</Button>
      <Button variant='outline'>Bottom</Button>
    </ButtonGroup>
  );
}

export function ButtonGroupToolbar() {
  return (
    <ButtonToolbar>
      <ButtonGroup>
        <Button size='s'>1</Button>
        <Button size='s'>2</Button>
        <Button size='s'>3</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size='s' variant='outline'>
          4
        </Button>
        <Button size='s' variant='outline'>
          5
        </Button>
        <Button size='s' variant='outline'>
          6
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size='s' variant='tonal'>
          7
        </Button>
        <Button size='s' variant='tonal'>
          8
        </Button>
      </ButtonGroup>
    </ButtonToolbar>
  );
}
