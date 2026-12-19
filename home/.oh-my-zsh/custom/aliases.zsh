alias less='less -R'
alias bath='bat -p -l help'

# If you're using GNU grep via Homebrew, this is fine.
alias grep='grep --color=auto'
alias egrep='grep -E'

# Check if ls supports GNU-specific flags before setting the alias
if command -v lsd > /dev/null 2>&1; then
  alias lsd='lsd'
fi

alias ls='ls --color=always -h --group-directories-first'
alias ll='ls -l'

alias reload='exec zsh'

alias py=python
alias tm='tmux'

alias cd-zsh='cd $ZSH/custom/'
alias cd-nvim='cd $HOME/.config/nvim'
alias cd-workshop='cd $HOME/Workshop'

# paginate command help like `command --help | bath`
alias bath='bat -l help -p'

# find file and open it with default editor
alias fzfo='fzf --print0 | xargs -0 -o $EDITOR'

alias n='nvim'
alias g='git'

if command -v tldr &> /dev/null; then
  if tldr --help 2>&1 | grep -q -- '--short-options'; then
    alias tldr='tldr --short-options'
  fi
fi
