# python-boilerplate

1. Create a new repo from this template.
2. Clone the new repo.
3. Initiate:

   ```
   ./init.py
   ```

4. From VS Code command palette, select `Dev Containers: Open Folder in Container...` and choose the repo's root.

> Note: To make git work in the dev container, the ssh-agent must be running on the local machine.
> Add to `~/.bashrc` on local host:
>
> ```bash
> # Start SSH agent if not already running (reuse across shells)
> SSH_ENV="$HOME/.ssh/agent-env"
> if [ -f "$SSH_ENV" ]; then
>     . "$SSH_ENV" > /dev/null
>     kill -0 "$SSH_AGENT_PID" 2>/dev/null || {
>         eval "$(ssh-agent -s)" > /dev/null
>         echo "export SSH_AUTH_SOCK=$SSH_AUTH_SOCK; export SSH_AGENT_PID=$SSH_AGENT_PID" > "$SSH_ENV"
>         ssh-add ~/.ssh/id_ed25519 2>/dev/null
>     }
> else
>     eval "$(ssh-agent -s)" > /dev/null
>     echo "export SSH_AUTH_SOCK=$SSH_AUTH_SOCK; export SSH_AGENT_PID=$SSH_AGENT_PID" > "$SSH_ENV"
>     chmod 600 "$SSH_ENV"
>     ssh-add ~/.ssh/id_ed25519 2>/dev/null
> fi
> ```
