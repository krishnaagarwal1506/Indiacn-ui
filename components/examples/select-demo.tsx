import { InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export function SelectDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='select-state' className='mb-2'>
        State
      </Label>
      <Select id='select-state' placeholder='Choose a state'>
        <option value='KA'>Karnataka</option>
        <option value='KL'>Kerala</option>
        <option value='MH'>Maharashtra</option>
        <option value='TN'>Tamil Nadu</option>
      </Select>
    </div>
  );
}

export function SelectSizes() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-4'>
      <Select size='s' aria-label='Small select' placeholder='Small'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
      <Select size='m' aria-label='Medium select' placeholder='Medium'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
      <Select size='l' aria-label='Large select' placeholder='Large'>
        <option value='1'>One</option>
        <option value='2'>Two</option>
      </Select>
    </div>
  );
}

export function SelectGroups() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='select-document' className='mb-2'>
        Proof document
      </Label>
      <Select id='select-document' placeholder='Choose a document'>
        <optgroup label='Identity'>
          <option value='aadhaar'>Aadhaar card</option>
          <option value='pan'>PAN card</option>
        </optgroup>
        <optgroup label='Address'>
          <option value='electricity'>Electricity bill</option>
          <option value='rent'>Rent agreement</option>
        </optgroup>
      </Select>
    </div>
  );
}

export function SelectStates() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='select-error' className='mb-2'>
          District
        </Label>
        <Select
          id='select-error'
          status='error'
          placeholder='Choose a district'
          aria-describedby='select-error-help'
        >
          <option value='mysuru'>Mysuru</option>
          <option value='udupi'>Udupi</option>
        </Select>
        <InputMessage id='select-error-help' status='error'>
          Choose the district you live in.
        </InputMessage>
      </div>
      <div>
        <Label htmlFor='select-disabled' className='mb-2'>
          Taluk
        </Label>
        <Select id='select-disabled' placeholder='Choose a district first' disabled />
      </div>
    </div>
  );
}
