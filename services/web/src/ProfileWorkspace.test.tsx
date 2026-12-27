import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProfileWorkspace } from './ProfileWorkspace.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('master profile workspace', () => {
  it('creates a review proposal for a manually entered skill without committing it', async () => {
    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/me/profile/proposals') && init?.method === 'POST') {
          return new Response(JSON.stringify({ proposalId: 'proposal-1' }), {
            status: 201,
          });
        }
        if (url.endsWith('/me/profile/proposals'))
          return new Response(JSON.stringify({ proposals: [] }));
        if (url.endsWith('/me/profile/versions'))
          return new Response(JSON.stringify({ versions: [] }));
        return new Response(JSON.stringify({ version: 0, records: [] }));
      },
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<ProfileWorkspace />);
    fireEvent.change(await screen.findByLabelText('Skill or technology'), {
      target: { value: 'TypeScript' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Propose fact' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /ready for review/i,
    );
    const proposalCall = fetchMock.mock.calls.find(
      (call) =>
        String(call[0]).endsWith('/me/profile/proposals') &&
        call[1]?.method === 'POST',
    );
    expect(proposalCall).toBeDefined();
    expect(JSON.parse(String(proposalCall?.[1]?.body))).toEqual({
      items: [
        {
          section: 'skills',
          action: 'add',
          data: { name: 'TypeScript' },
          verificationState: 'user_confirmed',
        },
      ],
    });
    await waitFor(() =>
      expect(
        screen.getByText(/no approved profile facts yet/i),
      ).toBeInTheDocument(),
    );
  });
});
